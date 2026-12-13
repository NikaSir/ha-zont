"""Read-only boiler observations, independent of an open frontend panel."""

from __future__ import annotations

import asyncio
from bisect import bisect_left
from copy import deepcopy
from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
from hashlib import sha256
import json
import logging
from math import isfinite
from pathlib import Path

import voluptuous as vol

from homeassistant.auth.permissions.const import POLICY_READ
from homeassistant.components import websocket_api
from homeassistant.const import EVENT_HOMEASSISTANT_STOP
from homeassistant.core import CoreState, callback
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.event import (
    async_call_later,
    async_track_state_change_event,
    async_track_state_report_event,
    async_track_time_interval,
)
from homeassistant.helpers.start import async_at_started
from homeassistant.helpers.storage import Store
from homeassistant.util import dt as dt_util

from .boiler_stats import summarize
from .const import DOMAIN, MAIN_MODULATION_ENTITY, RESERVE_RELAY_SUFFIX

_LOGGER = logging.getLogger(__name__)
DATA_KEY = "boiler_statistics"
SHORT_CYCLE_SECONDS = "short_cycle_seconds"
DEFAULT_SHORT_CYCLE_SECONDS = 180
RETENTION_SECONDS = 31 * 86400
_EPSILON = 0.000001
_ROLES = (("main", "Основной котёл"), ("reserve", "Резервный котёл"))
_SIGNALS = {"main": "ebus_modulation", "reserve": "relay_8"}
_SIGNALS_WITH_HISTORY = {*_SIGNALS.values(), "legacy"}
_MAX_REPORT_AGE = 120


def _number(value):
    if isinstance(value, bool):
        return None
    try:
        result = float(value)
    except (TypeError, ValueError, OverflowError):
        return None
    return result if isfinite(result) else None


def _binary(state):
    value = state.state if state is not None and not state.attributes.get("restored") else None
    return True if value == "on" else False if value == "off" else None


def _modulation(state):
    if (state is None or state.attributes.get("restored")
            or state.attributes.get("unit_of_measurement") != "%"):
        return None
    value = _number(str(state.state).replace(",", "."))
    return value if value is not None and 0 <= value <= 100 else None


def _stamp(value):
    if value.tzinfo is None:
        value = value.replace(tzinfo=timezone.utc)
    return value.timestamp()


def _scope(entry):
    return (entry.platform, entry.config_entry_id, entry.device_id)


def _identity(entry):
    return [*_scope(entry), getattr(entry, "id", None), str(entry.unique_id)]


@dataclass
class Binding:
    signal_kind: str
    entity_id: str | None = None
    online_entity_id: str | None = None
    fingerprint: str | None = None
    reason: str | None = None

    @property
    def valid(self):
        return self.fingerprint is not None

    @property
    def entity_ids(self):
        return tuple(entity for entity in (self.entity_id, self.online_entity_id) if entity)

    def source(self):
        return {"entity_id": self.entity_id, "online_entity_id": self.online_entity_id,
                "modulation_entity_id": self.entity_id if self.signal_kind == _SIGNALS["main"] else None,
                "mode_entity_id": None, "reason": self.reason}


def _bind(binding, source, online=None):
    binding.entity_id = source.entity_id
    binding.online_entity_id = online.entity_id if online else None
    identities = [binding.signal_kind, _identity(source)]
    if online:
        identities.append(_identity(online))
    binding.fingerprint = sha256(json.dumps(identities, ensure_ascii=False,
        separators=(",", ":")).encode()).hexdigest()


def discover_sources(hass, entry_id):
    """Use the same explicit sources as Overview and the same controller for eBUS."""
    entries = [item for item in er.async_get(hass).entities.values()
               if not item.disabled_by and item.unique_id]
    main, reserve = Binding(_SIGNALS["main"]), Binding(_SIGNALS["reserve"])
    sensors = [item for item in entries if item.platform in ("zont", "zont_ha")
               and item.config_entry_id and item.device_id]
    source = next((item for item in sensors if item.entity_id == MAIN_MODULATION_ENTITY), None)
    if source is None:
        main.reason = "Датчик модуляции eBUS основного котла не найден."
    else:
        main.entity_id = source.entity_id
        online = [item for item in sensors if _scope(item) == _scope(source)
                  and item.entity_id.startswith("binary_sensor.")
                  and str(item.unique_id).lower().endswith("_online")]
        online = [item for item in online if _is_connectivity(hass, item)]
        if len(online) == 1:
            _bind(main, source, online[0])
        else:
            main.reason = "Нет однозначного датчика связи с контроллером eBUS."
    relays = [item for item in entries if item.platform == DOMAIN and item.config_entry_id == entry_id
              and item.unique_id == entry_id + RESERVE_RELAY_SUFFIX
              and item.entity_id.startswith("binary_sensor.")]
    if len(relays) == 1:
        _bind(reserve, relays[0])
    else:
        reserve.reason = "Нет однозначного датчика реле № 8 резервного котла."
    return {"main": main, "reserve": reserve}


def _is_connectivity(hass, entry):
    state = hass.states.get(entry.entity_id)
    device_class = (getattr(entry, "original_device_class", None)
                    or (state.attributes.get("device_class") if state else None))
    return device_class in (None, "connectivity")


def _signal(binding, state):
    if binding.signal_kind == _SIGNALS["main"]:
        modulation = _modulation(state)
        return (modulation > 0 if modulation is not None else None), modulation
    return _binary(state), None


def _report_time(state):
    reported = getattr(state, "last_reported", None) or getattr(state, "last_updated", None)
    return _stamp(reported) if reported is not None else None


def _live_report(binding, states, at, report_after, observation=None):
    if not binding.valid:
        return _gap(at), None
    if binding.online_entity_id:
        online = states.get(binding.online_entity_id)
        if _binary(online) is not True:
            return _gap(at), None
        report_after = max(report_after, _stamp(online.last_changed or online.last_updated))
    if observation is None:
        state = states.get(binding.entity_id)
        reported = _report_time(state)
    else:
        state, reported = observation
    if reported is None or reported < report_after or not 0 <= at - reported <= _MAX_REPORT_AGE:
        return _gap(at), None
    active, modulation = _signal(binding, state)
    if active is None:
        return _gap(at), None
    return {"at": at, "active": active, "modulation": modulation, "mode": None}, reported


def _gap(at):
    return {"at": at, "active": None, "modulation": None, "mode": None}


def _append(samples, sample):
    """Retain endpoints while compacting repeated minute observations."""
    if samples and sample["at"] < samples[-1]["at"]:
        return
    if samples and sample["at"] == samples[-1]["at"]:
        if samples[-1]["active"] is None and sample["active"] is not None:
            sample = {**sample, "at": sample["at"] + _EPSILON}
        else:
            samples[-1] = sample
            return
    if len(samples) >= 2 and all(samples[-2][key] == samples[-1][key] == sample[key]
                                 for key in ("active", "modulation", "mode")):
        samples[-1] = sample
    else:
        samples.append(sample)


def _trim(samples, now):
    cutoff = now - RETENTION_SECONDS
    first = next((index for index, item in enumerate(samples) if item["at"] >= cutoff), len(samples))
    if first > 1:
        del samples[:first - 1]


def _empty_series():
    return {"fingerprint": None, "signal_kind": None, "entity_ids": [],
            "samples": [], "previous_sources": [], "backfilled": False}


def _previous_source(series, kind):
    samples = series["samples"]
    if not any(sample["active"] is not None for sample in samples):
        return []
    # The saved observations are the evidence. Never extend the old state to
    # the time a different source is discovered or the archive is loaded.
    ended_at = samples[-1]["at"]
    if samples[-1]["active"] is not None:
        ended_at += _EPSILON
        _append(samples, _gap(ended_at))
    return [{"signal_kind": kind, "samples": samples, "ended_at": ended_at}]


def _trim_series(series, now):
    _trim(series["samples"], now)
    cutoff = now - RETENTION_SECONDS
    series["previous_sources"] = [period for period in series["previous_sources"]
                                  if period["ended_at"] > cutoff]
    for period in series["previous_sources"]:
        _trim(period["samples"], now)


def _read_storage(path, key):
    file = Path(path)
    try:
        raw = file.read_text(encoding="utf-8")
    except FileNotFoundError:
        if any(file.parent.glob(file.name + ".corrupt.*")):
            raise ValueError("Архив статистики повреждён; требуется восстановление") from None
        return None
    wrapper = json.loads(raw)
    if (not isinstance(wrapper, dict) or type(wrapper.get("version")) is not int
            or wrapper["version"] != 1 or type(wrapper.get("minor_version", 1)) is not int
            or wrapper.get("minor_version", 1) != 1 or wrapper.get("key") != key):
        raise ValueError("Неподдерживаемый формат архива статистики")
    if not isinstance(wrapper.get("data"), dict):
        raise ValueError("Повреждён контейнер данных архива статистики")
    return wrapper["data"]


def _validate_samples(samples, latest):
    if not isinstance(samples, list):
        raise ValueError("Повреждены наблюдения котла")
    previous = float("-inf")
    for sample in samples:
        at = sample.get("at") if isinstance(sample, dict) else None
        if (type(at) not in (int, float) or not isfinite(at) or at < previous or at > latest
                or (sample.get("active") is not None and type(sample["active"]) is not bool)
                or sample.get("mode") not in (None, "heating", "dhw")):
            raise ValueError("Повреждён порядок наблюдений")
        modulation = sample.get("modulation")
        if modulation is not None and (_number(modulation) is None or not 0 <= float(modulation) <= 100):
            raise ValueError("Повреждены наблюдения модуляции")
        previous = at


def _validate_storage(data):
    schema, checkpoint = data.get("schema"), data.get("checkpoint")
    if type(schema) is not int or schema not in (1, 2) or type(checkpoint) not in (int, float) or not isfinite(checkpoint):
        raise ValueError("Повреждён заголовок архива статистики")
    boilers = data.get("boilers")
    if not isinstance(boilers, dict):
        raise ValueError("Повреждён контейнер наблюдений котлов")
    for role, _label in _ROLES:
        series = boilers.get(role)
        if not isinstance(series, dict):
            raise ValueError("Повреждены наблюдения котла")
        fingerprint = series.get("fingerprint")
        if fingerprint is not None and (not isinstance(fingerprint, str) or len(fingerprint) != 64):
            raise ValueError("Повреждена привязка источника")
        _validate_samples(series.get("samples"), checkpoint + 1)
        if schema == 1:
            continue
        ids = series.get("entity_ids")
        periods = series.get("previous_sources")
        if (series.get("signal_kind") != (_SIGNALS[role] if fingerprint else None)
                or not isinstance(ids, list) or not all(isinstance(item, str) for item in ids)
                or not isinstance(periods, list) or type(series.get("backfilled")) is not bool):
            raise ValueError("Повреждены данные источников статистики")
        previous_end = float("-inf")
        for period in periods:
            ended_at = period.get("ended_at") if isinstance(period, dict) else None
            if (type(ended_at) not in (int, float) or not isfinite(ended_at)
                    or not previous_end <= ended_at <= checkpoint + 1
                    or period.get("signal_kind") not in _SIGNALS_WITH_HISTORY):
                raise ValueError("Повреждён архив предыдущего источника")
            _validate_samples(period.get("samples"), ended_at)
            samples = period["samples"]
            if (not samples or samples[-1]["at"] != ended_at or samples[-1]["active"] is not None
                    or samples[0]["at"] < previous_end - _EPSILON):
                raise ValueError("Повреждены границы предыдущего источника")
            previous_end = ended_at
    return data


def _read_recorder(hass, start, end, entity_ids):
    """Read states and run boundaries together in Recorder's database executor."""
    from sqlalchemy import or_
    from homeassistant.components.recorder import history
    from homeassistant.components.recorder.db_schema import RecorderRuns
    from homeassistant.helpers.recorder import session_scope

    states = history.get_significant_states(hass, start, end, entity_ids,
        include_start_time_state=True, significant_changes_only=False,
        minimal_response=False, no_attributes=False)
    with session_scope(hass=hass, read_only=True) as session:
        rows = (session.query(RecorderRuns).filter(RecorderRuns.start < end)
            .filter(or_(RecorderRuns.end.is_(None), RecorderRuns.end > start))
            .order_by(RecorderRuns.start.asc()).all())
        runs = [{"start": _stamp(row.start), "end": _stamp(row.end) if row.end else None,
                 "closed_incorrect": bool(row.closed_incorrect)} for row in rows]
    if states and not runs:
        raise ValueError("Границы запусков Recorder недоступны")
    return states, runs


def _history_samples(binding, history, runs, start, end):
    """Use actual Recorder rows as reports, never infer unchanged telemetry."""
    events, online_seed = [], None
    for entity_id in binding.entity_ids:
        for state in history.get(entity_id, []):
            at = _stamp(state.last_updated)
            if at <= start and entity_id == binding.online_entity_id:
                online_seed = state
            elif start < at < end:
                events.append((at, entity_id, state))
    # Check the matching controller first for simultaneous source/link records.
    events.sort(key=lambda item: (item[0], item[1] != binding.online_entity_id))
    samples = []
    for run in runs:
        left, right = max(start, run["start"]), min(end, run["end"] or end)
        if left >= right:
            continue
        online = not binding.online_entity_id or (run["start"] <= start and _binary(online_seed) is True)
        deadline, last_report = None, None
        _append(samples, _gap(left))
        index = bisect_left(events, left, key=lambda event: event[0])
        while index < len(events) and events[index][0] < right:
            first = index
            batch_end = events[first][0] + 1
            while index < len(events) and events[index][0] <= batch_end and events[index][0] < right:
                index += 1
            batch = events[first:index]
            lost_link = max((at for at, entity, state in batch
                             if entity == binding.online_entity_id and _binary(state) is not True),
                            default=float("-inf"))
            for at, entity_id, state in batch:
                if deadline is not None and at > deadline:
                    _append(samples, _gap(deadline))
                    deadline = None
                if entity_id == binding.online_entity_id:
                    online = _binary(state) is True
                    if not online:
                        _append(samples, _gap(at))
                        deadline = None
                elif at >= lost_link:
                    active, modulation = _signal(binding, state)
                    if online and active is not None:
                        _append(samples, {"at": at, "active": active, "modulation": modulation, "mode": None})
                        last_report = at
                        deadline = at + _MAX_REPORT_AGE
                    else:
                        _append(samples, _gap(at))
                        deadline = None
        close = min(right, deadline) if deadline is not None else right
        if run["closed_incorrect"] and last_report is not None:
            close = min(close, last_report + _EPSILON)
            while samples and samples[-1]["at"] > close:
                samples.pop()
        _append(samples, _gap(close))
    return samples


def _window_samples(samples, start):
    first = max(0, bisect_left(samples, start, key=lambda sample: sample["at"]) - 1)
    return [sample.copy() for sample in samples[first:]]


def _calculate_snapshot(snapshot, start, end):
    """Only immutable copied Python data enters this executor calculation."""
    threshold = snapshot["short_cycle_seconds"]
    for boiler in snapshot["boilers"]:
        boiler["summary"] = summarize(boiler.pop("samples"), start, end, threshold)
        periods = boiler.pop("previous_sources")
        boiler["previous_sources"] = []
        for period in periods:
            summary = summarize(period.pop("samples"), start, end, threshold)
            if summary["known_seconds"] > 0:
                boiler["previous_sources"].append({**period, "summary": summary})
    return snapshot


class BoilerStatistics:
    """Own subscriptions, retention and persistence for the two independent boilers."""

    def __init__(self, hass, entry):
        self.hass, self.entry = hass, entry
        self.store = Store(hass, 1, f"{DOMAIN}.boiler_statistics.{entry.entry_id}",
            atomic_writes=True, serialize_in_event_loop=False)
        self.series = {role: _empty_series() for role, _label in _ROLES}
        self.bindings = {}
        self.checkpoint = dt_util.utcnow().timestamp()
        self.started_at = self.checkpoint
        self.loaded = False
        self.stopped = False
        self.storage_error = None
        self.storage_blocked = False
        self.history_error = None
        self._dirty = False
        self._save_lock = asyncio.Lock()
        self._stop_lock = asyncio.Lock()
        self._tasks = set()
        self._unsubscribers = []
        self._state_unsubscribe = None
        self._report_unsubscribe = None
        self._batch_unsubscribe = None
        self._batch_at = None
        self._batch_gaps = {}
        self._batch_reports = {}
        self._save_task = None
        self._history_task = None
        self._backfill_attempted = set()
        self._minimum_report = {}
        self._expires = {}

    def _spawn(self, coroutine, name):
        task = self.entry.async_create_background_task(self.hass, coroutine, name)
        self._tasks.add(task)
        task.add_done_callback(self._tasks.discard)
        return task

    @callback
    def start(self):
        self._discover()
        self._capture(self.started_at)
        self._unsubscribers.extend([
            self.hass.bus.async_listen(er.EVENT_ENTITY_REGISTRY_UPDATED, self._registry_changed),
            async_track_time_interval(self.hass, self._heartbeat, timedelta(minutes=1)),
            self.hass.bus.async_listen_once(EVENT_HOMEASSISTANT_STOP, self._shutdown),
            async_at_started(self.hass, self._at_started),
        ])

    @callback
    def _at_started(self, _hass):
        if not self.stopped and self._history_task is None:
            self._history_task = self._spawn(self._bootstrap(), "ZONT boiler statistics bootstrap")

    @callback
    def _registry_changed(self, _event):
        if not self.stopped:
            self._discover()
            self._queue_snapshot(dt_util.utcnow().timestamp())

    @callback
    def _discover(self):
        bindings = discover_sources(self.hass, self.entry.entry_id)
        old_ids = {entity for binding in self.bindings.values() for entity in binding.entity_ids}
        old_sources = {binding.entity_id for binding in self.bindings.values() if binding.valid}
        at = dt_util.utcnow().timestamp()
        for role, binding in bindings.items():
            series = self.series[role]
            old = self.bindings.get(role)
            if old and (old.valid != binding.valid or old.fingerprint != binding.fingerprint):
                self._minimum_report[role] = at
                self._batch_reports.pop(role, None)
                self._batch_gaps.setdefault(role, at)
            if not binding.valid:
                continue
            if binding.fingerprint != series["fingerprint"]:
                previous = series["previous_sources"]
                if series["fingerprint"]:
                    previous += _previous_source(series, series["signal_kind"])
                    self._batch_gaps[role] = at
                    self._expires.pop(role, None)
                self.series[role] = series = {**_empty_series(), "fingerprint": binding.fingerprint,
                    "signal_kind": binding.signal_kind, "previous_sources": previous,
                    # Recorder entity IDs can have belonged to the old source.
                    "backfilled": series["backfilled"] or bool(series["fingerprint"])}
                self._dirty = True
            if series["entity_ids"] != list(binding.entity_ids):
                series["entity_ids"] = list(binding.entity_ids)
                self._dirty = True
        self.bindings = bindings
        ids = {entity for binding in bindings.values() for entity in binding.entity_ids}
        sources = {binding.entity_id for binding in bindings.values() if binding.valid}
        if ids != old_ids:
            if self._state_unsubscribe:
                self._state_unsubscribe()
            self._state_unsubscribe = async_track_state_change_event(self.hass, sorted(ids), self._changed) if ids else None
        if sources != old_sources:
            if self._report_unsubscribe:
                self._report_unsubscribe()
            self._report_unsubscribe = async_track_state_report_event(self.hass, sorted(sources), self._changed) if sources else None

    @callback
    def _changed(self, event):
        if self.stopped:
            return
        at = _stamp(event.time_fired)
        entity_id, state = event.data["entity_id"], event.data.get("new_state")
        for role, binding in self.bindings.items():
            if entity_id == binding.online_entity_id and _binary(state) is not True:
                self._batch_gaps.setdefault(role, at)
            if entity_id != binding.entity_id:
                continue
            if "old_state" in event.data and event.data["old_state"] is None:
                self._batch_gaps.setdefault(role, at)
            reported = event.data.get("last_reported") or getattr(state, "last_updated", None)
            self._batch_reports.setdefault(role, []).append((at, state, _stamp(reported) if reported else None))
        self._queue_snapshot(at)

    @callback
    def _queue_snapshot(self, at):
        self._batch_at = max(at, self._batch_at or at)
        if self._batch_unsubscribe is None:
            self._batch_unsubscribe = async_call_later(self.hass, 1, self._flush_batch)

    @callback
    def _flush_batch(self, _now=None):
        if self._batch_unsubscribe:
            self._batch_unsubscribe()
            self._batch_unsubscribe = None
        if self.stopped or self._batch_at is None:
            return
        at = self._batch_at
        self._batch_at = None
        if self._capture(at):
            self._schedule_save()

    def _record(self, role, samples, sample, reported):
        at = sample["at"]
        expiry = self._expires.get(role)
        previous = samples[-1]["active"] if samples else None
        expired = expiry is not None and at >= expiry and (reported is None or reported > expiry)
        if expired:
            _append(samples, _gap(expiry))
        if reported is None:
            self._expires.pop(role, None)
        else:
            self._expires[role] = reported + _MAX_REPORT_AGE
        _append(samples, sample)
        return expired or sample["active"] != previous

    @callback
    def _capture(self, at):
        changed = False
        for role, binding in self.bindings.items():
            samples = self.series[role]["samples"]
            report_after = self._minimum_report.get(role, float("-inf"))
            gap = self._batch_gaps.pop(role, None)
            if gap is not None:
                # Same-poll changes before a lost link are ambiguous. A new
                # reading after recovery starts from an unknown baseline.
                changed |= self._record(role, samples, _gap(gap), None)
                report_after = max(report_after, gap)
                self._minimum_report[role] = report_after
            for observed, state, reported in self._batch_reports.pop(role, []):
                if observed < report_after:
                    continue
                sample, accepted = _live_report(binding, self.hass.states, observed, report_after, (state, reported))
                changed |= self._record(role, samples, sample, accepted)
            sample, reported = _live_report(binding, self.hass.states, at, report_after)
            changed |= self._record(role, samples, sample, reported)
            _trim_series(self.series[role], at)
        self.checkpoint = max(self.checkpoint, at,
            *(series["samples"][-1]["at"] for series in self.series.values() if series["samples"]))
        self._dirty = True
        return changed

    @callback
    def _heartbeat(self, now):
        if self.stopped:
            return
        self._discover()
        if self._batch_unsubscribe is None:
            self._capture(_stamp(now))
            self._schedule_save()
        if self.loaded and self._history_task is None and any(
                binding.valid and not self.series[role]["backfilled"]
                and binding.fingerprint not in self._backfill_attempted
                for role, binding in self.bindings.items()):
            self._history_task = self._spawn(self._backfill(), "ZONT boiler history backfill")

    async def _bootstrap(self):
        try:
            saved = await self.hass.async_add_executor_job(_read_storage, self.store.path, self.store.key)
            if saved is not None:
                saved = _validate_storage(saved)
                for role, _label in _ROLES:
                    old, live = saved["boilers"][role], self.series[role]
                    if saved["schema"] == 1:
                        live["previous_sources"] = _previous_source(old, "legacy") + live["previous_sources"]
                        live["backfilled"] |= bool(old["fingerprint"] or live["previous_sources"])
                    elif old["fingerprint"] == live["fingerprint"] or not live["fingerprint"]:
                        # Keep compatible history even when the source has not
                        # registered yet on this HA startup.
                        if old["samples"]:
                            _append(old["samples"], _gap(old["samples"][-1]["at"] + _EPSILON))
                        for sample in live["samples"]:
                            _append(old["samples"], sample)
                        old["entity_ids"] = live["entity_ids"] or old["entity_ids"]
                        old["previous_sources"] += live["previous_sources"]
                        self.series[role] = old
                    else:
                        previous = _previous_source(old, old["signal_kind"]) if old["fingerprint"] else []
                        live["previous_sources"] = old["previous_sources"] + previous + live["previous_sources"]
                        live["backfilled"] |= old["backfilled"] or bool(old["fingerprint"])
                    _trim_series(self.series[role], self.checkpoint)
            self.loaded = True
            await self._backfill()
            await self._save()
        except asyncio.CancelledError:
            raise
        except (OSError, ValueError, TypeError, KeyError) as err:
            self.storage_error = str(err)
            self.storage_blocked = True
            _LOGGER.error("Boiler statistics archive unavailable: %s", err)
        finally:
            self._history_task = None

    async def _backfill(self):
        selected = {role: deepcopy(binding) for role, binding in self.bindings.items()
                    if binding.valid and not self.series[role]["backfilled"]
                    and binding.fingerprint not in self._backfill_attempted}
        if not selected or self.stopped:
            return
        # A failed attempt remains retryable in storage, but not on every minute
        # heartbeat. A new manager load starts with an empty attempt set.
        self._backfill_attempted.update(binding.fingerprint for binding in selected.values())
        # Live collection already owns everything since its first observation;
        # a late-discovered source must not lose those samples during backfill.
        cutoff = min((self.series[role]["samples"][0]["at"] for role in selected
                      if self.series[role]["samples"]), default=dt_util.utcnow().timestamp())
        start = cutoff - RETENTION_SECONDS
        ids = sorted({entity for binding in selected.values() for entity in binding.entity_ids})
        try:
            from homeassistant.helpers.recorder import get_instance
            recorder = get_instance(self.hass)
            async with asyncio.timeout(30):
                if not await asyncio.shield(recorder.async_db_ready):
                    raise ValueError("Recorder не готов")
                if future := recorder.async_get_commit_future():
                    await asyncio.shield(future)
                states, runs = await recorder.async_add_executor_job(_read_recorder, self.hass,
                    datetime.fromtimestamp(start, timezone.utc), datetime.fromtimestamp(cutoff, timezone.utc), ids)
            for role, binding in selected.items():
                series = self.series[role]
                if series["fingerprint"] != binding.fingerprint:
                    continue
                samples = await self.hass.async_add_executor_job(
                    _history_samples, binding, states, runs, start, cutoff)
                # Discovery can change while the pure conversion runs in a worker.
                if self.series[role]["fingerprint"] != binding.fingerprint:
                    continue
                series = self.series[role]
                # The first current observation is a baseline after the collector
                # starts, not a witnessed change from Recorder's final old state.
                _append(samples, _gap(cutoff - _EPSILON))
                for sample in series["samples"]:
                    _append(samples, sample)
                series["samples"] = samples
                series["backfilled"] = True
                _trim(samples, dt_util.utcnow().timestamp())
            self.history_error = None
            self._dirty = True
        except asyncio.CancelledError:
            raise
        except Exception as err:
            self.history_error = "История Recorder недоступна; собираются новые наблюдения."
            # Keep live collection even with excluded entities or a failed database.
            # Persist the unfinished state so the next integration load retries.
            self._dirty = True
            _LOGGER.warning("Boiler statistics history unavailable: %s", err)
        finally:
            self._history_task = None

    @callback
    def _schedule_save(self):
        if self.loaded and not self.storage_blocked and not self.stopped and (self._save_task is None or self._save_task.done()):
            self._save_task = self._spawn(self._save(), "ZONT boiler statistics save")

    async def _save(self):
        if not self.loaded or self.storage_blocked:
            return
        async with self._save_lock:
            while self._dirty:
                self._dirty = False
                self.checkpoint = max([self.checkpoint] + [series["samples"][-1]["at"]
                    for series in self.series.values() if series["samples"]])
                envelope = {"schema": 2, "checkpoint": self.checkpoint,
                            "boilers": deepcopy(self.series)}
                try:
                    # Cancelling an executor await cannot stop the actual disk
                    # writer. Keep the serialization lock until that write ends.
                    write = asyncio.create_task(self.store.async_save(envelope))
                    try:
                        await asyncio.shield(write)
                    except asyncio.CancelledError:
                        await write
                        self._dirty = True
                        raise
                    # HA defers stopping-phase writes to FINAL_WRITE itself.
                    if self.hass.state != CoreState.stopping:
                        saved = await self.hass.async_add_executor_job(_read_storage, self.store.path, self.store.key)
                        if saved != envelope:
                            raise OSError("Не подтверждено сохранение статистики на диске")
                    self.storage_error = None
                except (OSError, ValueError, TypeError) as err:
                    self.storage_error = str(err)
                    self._dirty = True
                    _LOGGER.error("Boiler statistics save failed: %s", err)
                    break

    async def _shutdown(self, _event):
        await self.async_stop()

    async def async_stop(self):
        async with self._stop_lock:
            if self.stopped:
                return
            self._flush_batch()
            at = max(dt_util.utcnow().timestamp(), self.checkpoint) + _EPSILON
            for role, series in self.series.items():
                self._record(role, series["samples"], _gap(at), None)
            self.checkpoint = max(self.checkpoint, at)
            self._dirty = True
            self.stopped = True
            if self._state_unsubscribe:
                self._state_unsubscribe()
                self._state_unsubscribe = None
            if self._report_unsubscribe:
                self._report_unsubscribe()
                self._report_unsubscribe = None
            if self._batch_unsubscribe:
                self._batch_unsubscribe()
                self._batch_unsubscribe = None
            for unsubscribe in self._unsubscribers:
                unsubscribe()
            self._unsubscribers.clear()
            tasks = [task for task in self._tasks if task is not asyncio.current_task()]
            for task in tasks:
                task.cancel()
            if tasks:
                await asyncio.gather(*tasks, return_exceptions=True)
            await self._save()

    def can_read(self, user):
        if user is None:
            return False
        if user.is_admin:
            return True
        permissions = getattr(user, "permissions", None)
        ids = {entity for binding in self.bindings.values() for entity in binding.entity_ids}
        ids.update(entity for series in self.series.values() for entity in series["entity_ids"])
        return permissions is not None and all(permissions.check_entity(entity, POLICY_READ) for entity in ids)

    def _snapshot_input(self, days, include_previous=True):
        if type(days) is not int or days not in (1, 7, 30):
            raise ValueError("Период должен быть 1, 7 или 30 дней")
        end = dt_util.utcnow().timestamp()
        start = end - days * 86400
        threshold = self.entry.options.get(SHORT_CYCLE_SECONDS, DEFAULT_SHORT_CYCLE_SECONDS)
        if (type(threshold) not in (int, float) or not isfinite(threshold)
                or not 30 <= threshold <= 1800 or int(threshold) != threshold):
            threshold = DEFAULT_SHORT_CYCLE_SECONDS
        boilers = []
        for role, name in _ROLES:
            binding, series = self.bindings[role], self.series[role]
            samples, previous = [], []
            if not self.storage_blocked:
                samples = _window_samples(series["samples"], start)
                boundaries = (self._expires.get(role), self._batch_gaps.get(role))
                coverage_end = min((at for at in boundaries if at is not None), default=end)
                if coverage_end < end:
                    _append(samples, _gap(coverage_end))
                if include_previous:
                    previous = [{**period, "samples": _window_samples(period["samples"], start)}
                                for period in series["previous_sources"] if period["ended_at"] > start]
            current = _gap(end)
            if not self.storage_blocked and binding.valid:
                report_after = max(self._minimum_report.get(role, float("-inf")),
                                   self._batch_gaps.get(role, float("-inf")))
                current, _ = _live_report(binding, self.hass.states, end, report_after)
            warnings = [binding.reason] if binding.reason else []
            if binding.valid and current["active"] is None:
                warnings.append("Нет свежих подтверждённых данных об источнике.")
            if self.history_error:
                warnings.append(self.history_error)
            if self.storage_error:
                warnings.append("Сохранение статистики недоступно: " + self.storage_error)
            boilers.append({"id": role, "name": name, "signal_kind": binding.signal_kind,
                "source": binding.source(), "current": {"active": current["active"], "modulation": current["modulation"]},
                "samples": samples, "previous_sources": previous, "warnings": warnings})
        status = ("storage_error" if self.storage_error else "starting" if not self.loaded
                  else "history_unavailable" if self.history_error else "no_sources" if not any(b.valid for b in self.bindings.values())
                  else "partial" if any(b["current"]["active"] is None for b in boilers) else "collecting")
        centre = self.hass.services.has_service("nikas_notifications", "register_source") and self.hass.services.has_service("nikas_notifications", "sync_source")
        snapshot = {"generated_at": datetime.fromtimestamp(end, timezone.utc).isoformat(), "days": days,
            "short_cycle_seconds": threshold, "notification_status": "unsupported" if centre else "unavailable",
            "collection_status": status, "boilers": boilers}
        return snapshot, start, end

    def snapshot(self, days=1):
        """Synchronous internal snapshot; WebSocket uses the executor counterpart."""
        return _calculate_snapshot(*self._snapshot_input(days))

    async def async_snapshot(self, days=1, *, include_previous=True):
        return await self.hass.async_add_executor_job(
            _calculate_snapshot, *self._snapshot_input(days, include_previous))


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/boiler_statistics",
                                  vol.Optional("days", default=1): vol.In((1, 7, 30))})
@websocket_api.async_response
async def statistics_command(hass, connection, msg):
    manager = hass.data.get(DOMAIN, {}).get(DATA_KEY)
    if manager is None:
        connection.send_error(msg["id"], "not_loaded", "Сбор статистики не загружен")
        return
    if not manager.can_read(connection.user):
        connection.send_error(msg["id"], "unauthorized", "Нет доступа ко всем источникам статистики")
        return
    try:
        # Legacy archives contain only a fingerprint. Prior entity read
        # permissions cannot be established from that archive.
        connection.send_result(msg["id"], await manager.async_snapshot(
            msg.get("days", 1), include_previous=connection.user.is_admin))
    except (ValueError, TypeError) as err:
        connection.send_error(msg["id"], "invalid_request", str(err))


async def async_setup_statistics(hass, entry):
    """Subscribe first; bootstrap in a cancellable background task after HA starts."""
    data = hass.data.setdefault(DOMAIN, {})
    if DATA_KEY in data:
        return
    manager = BoilerStatistics(hass, entry)
    data[DATA_KEY] = manager
    if not data.get("boiler_statistics_ws_registered"):
        websocket_api.async_register_command(hass, statistics_command)
        data["boiler_statistics_ws_registered"] = True
    manager.start()


async def async_unload_statistics(hass):
    manager = hass.data.get(DOMAIN, {}).pop(DATA_KEY, None)
    if manager is not None:
        await manager.async_stop()
