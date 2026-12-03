"""Read-only boiler observations, independent of an open frontend panel."""

from __future__ import annotations

import asyncio
from bisect import bisect_left
from copy import deepcopy
from dataclasses import dataclass, field
from datetime import datetime, timedelta, timezone
from hashlib import sha256
import json
import logging
from math import isfinite
from pathlib import Path
import re

import voluptuous as vol

from homeassistant.auth.permissions.const import POLICY_READ
from homeassistant.components import websocket_api
from homeassistant.const import EVENT_HOMEASSISTANT_STOP
from homeassistant.core import CoreState, callback
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.event import (
    async_call_later,
    async_track_state_change_event,
    async_track_time_interval,
)
from homeassistant.helpers.start import async_at_started
from homeassistant.helpers.storage import Store
from homeassistant.util import dt as dt_util

from .boiler_stats import summarize
from .const import DOMAIN

_LOGGER = logging.getLogger(__name__)
DATA_KEY = "boiler_statistics"
SHORT_CYCLE_SECONDS = "short_cycle_seconds"
DEFAULT_SHORT_CYCLE_SECONDS = 180
RETENTION_SECONDS = 31 * 86400
_EPSILON = 0.000001
_ROLES = (("main", "Основной котёл"), ("reserve", "Резервный котёл"))
_ROLE_PATTERNS = {
    "main": re.compile(r"основн[а-яё]*|\bmain\b|\bprimary\b", re.I),
    "reserve": re.compile(r"резерв[а-яё]*|\breserve\b|\bbackup\b", re.I),
}
_FLAME = re.compile(r"горелк[а-яё]*|плам[а-яё]*|\bburner\b|\bflame\b", re.I)
_DEMAND = re.compile(r"разреш|запрос|потребност|enable|demand|request", re.I)


def _number(value):
    if isinstance(value, bool):
        return None
    try:
        result = float(value)
    except (TypeError, ValueError, OverflowError):
        return None
    return result if isfinite(result) else None


def _binary(state):
    value = getattr(state, "state", None)
    return True if value == "on" else False if value == "off" else None


def _modulation(state):
    if state is not None and state.attributes.get("unit_of_measurement") not in (None, "%"):
        return None
    value = _number(getattr(state, "state", None))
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
    entity_id: str | None = None
    online_entity_id: str | None = None
    modulation_entity_id: str | None = None
    mode_entity_id: str | None = None
    signal_kind: str | None = None
    fingerprint: str | None = None
    reason: str | None = None
    warnings: list[str] = field(default_factory=list)

    @property
    def valid(self):
        return bool(self.entity_id and self.online_entity_id and self.fingerprint)

    @property
    def entity_ids(self):
        return tuple(item for item in (self.entity_id, self.online_entity_id,
            self.modulation_entity_id, self.mode_entity_id) if item)

    def source(self):
        return {key: getattr(self, key) for key in ("entity_id", "modulation_entity_id",
            "online_entity_id", "mode_entity_id", "reason")}


def discover_sources(hass):
    """Use original registry identity; a display-name rename cannot bind a source."""
    entries = [item for item in er.async_get(hass).entities.values()
        if item.platform in ("zont", "zont_ha") and not item.disabled_by
        and item.device_id and item.config_entry_id and item.unique_id]

    def name(item):
        return getattr(item, "original_name", None) or ""

    def device_class(item):
        state = hass.states.get(item.entity_id)
        return (getattr(item, "original_device_class", None)
                or (state.attributes.get("device_class") if state else None))

    def unit(item):
        registered = getattr(item, "unit_of_measurement", None)
        if registered is not None:
            return registered
        state = hass.states.get(item.entity_id)
        return state.attributes.get("unit_of_measurement") if state else None

    result = {}
    for role, _label in _ROLES:
        pattern, other = _ROLE_PATTERNS[role], _ROLE_PATTERNS["reserve" if role == "main" else "main"]
        candidates = [item for item in entries if item.entity_id.startswith("binary_sensor.")
            and pattern.search(name(item)) and not other.search(name(item))
            and not _DEMAND.search(name(item))]
        flames = [item for item in candidates if _FLAME.search(name(item))
            and device_class(item) in ("heat", "running", None)
            and re.search(r"_(burner|flame)$", str(item.unique_id), re.I)]
        activity = [item for item in candidates if str(item.unique_id).endswith("_boiler")
            and re.search(r"состояние|\bstatus\b|\bstate\b", name(item), re.I)
            and device_class(item) in ("heat", "running", None)]
        selected = flames or activity
        if len(selected) != 1:
            result[role] = Binding(reason="Несколько подходящих источников активности" if selected
                                   else "Источник активности не найден")
            continue
        source = selected[0]
        binding = Binding(entity_id=source.entity_id, signal_kind="burner" if flames else "activity")
        scoped = [item for item in entries if _scope(item) == _scope(source)]
        online = [item for item in scoped if item.entity_id.startswith("binary_sensor.")
            and str(item.unique_id).endswith("_online")
            and device_class(item) in ("connectivity", None)]
        if len(online) != 1:
            binding.reason = "Несколько источников связи этого контроллера" if online else "Источник связи этого контроллера не найден"
            result[role] = binding
            continue
        binding.online_entity_id = online[0].entity_id
        modulation = [item for item in scoped if item.entity_id.startswith("sensor.")
            and pattern.search(name(item)) and not other.search(name(item))
            and re.search(r"модуляц|modulation", name(item), re.I)
            and unit(item) == "%"]
        if len(modulation) == 1:
            binding.modulation_entity_id = modulation[0].entity_id
        elif modulation:
            binding.warnings.append("Источник модуляции неоднозначен.")
        identities = [_identity(source), _identity(online[0])]
        if binding.modulation_entity_id:
            identities.append(_identity(modulation[0]))
        binding.fingerprint = sha256(json.dumps(identities, ensure_ascii=False,
            separators=(",", ":")).encode()).hexdigest()
        result[role] = binding
    return result


def _sample(binding, states, at):
    online = _binary(states.get(binding.online_entity_id)) if binding.valid else None
    active = _binary(states.get(binding.entity_id)) if online is True else None
    modulation = _modulation(states.get(binding.modulation_entity_id)) if active is not None and binding.modulation_entity_id else None
    return {"at": at, "active": active, "modulation": modulation, "mode": None}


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
    return {"fingerprint": None, "samples": [], "source_changed_at": None, "backfilled": False}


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


def _validate_storage(data):
    if not isinstance(data, dict) or data.get("schema") != 1 or _number(data.get("checkpoint")) is None:
        raise ValueError("Повреждён заголовок архива статистики")
    boilers = data.get("boilers")
    if not isinstance(boilers, dict):
        raise ValueError("Повреждён контейнер наблюдений котлов")
    for role, _label in _ROLES:
        series = boilers.get(role)
        if not isinstance(series, dict) or not isinstance(series.get("samples"), list):
            raise ValueError("Повреждены наблюдения котла")
        fingerprint = series.get("fingerprint")
        if fingerprint is not None and (not isinstance(fingerprint, str) or len(fingerprint) != 64):
            raise ValueError("Повреждена привязка источника")
        previous = float("-inf")
        for sample in series["samples"]:
            at = _number(sample.get("at")) if isinstance(sample, dict) else None
            if (at is None or at < previous or at > data["checkpoint"] + 1
                    or sample.get("active") not in (True, False, None)
                    or (sample.get("active") is not None and type(sample["active"]) is not bool)
                    or sample.get("mode") not in (None, "heating", "dhw")):
                raise ValueError("Повреждён порядок наблюдений")
            modulation = sample.get("modulation")
            if modulation is not None and (_number(modulation) is None or not 0 <= float(modulation) <= 100):
                raise ValueError("Повреждены наблюдения модуляции")
            previous = at
    return data


def _read_recorder(hass, start, end, entity_ids):
    """Read states and run boundaries together in Recorder's database executor."""
    from sqlalchemy import or_
    from homeassistant.components.recorder import history
    from homeassistant.components.recorder.db_schema import RecorderRuns
    from homeassistant.helpers.recorder import session_scope

    states = history.get_significant_states(hass, start, end, entity_ids,
        include_start_time_state=True, significant_changes_only=False,
        minimal_response=False, no_attributes=True)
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
    """Seed values never establish coverage; each HA run needs a fresh activity row."""
    events, seed = [], {}
    for entity_id in binding.entity_ids:
        for state in history.get(entity_id, []):
            at = _stamp(state.last_updated)
            if at <= start:
                seed[entity_id] = state
            elif at < end:
                events.append((at, entity_id, state))
    events.sort(key=lambda item: item[0])
    samples = []
    for run in runs:
        left, right = max(start, run["start"]), min(end, run["end"] or end)
        if left >= right:
            continue
        values = dict(seed) if run["start"] <= start else {}
        activity_at = None
        online = _binary(values.get(binding.online_entity_id))
        rearm_at = None
        selected = [event for event in events if left <= event[0] < right]
        _append(samples, _gap(left))
        index, last_observed = 0, None
        while index < len(selected):
            batch_start, group = selected[index][0], []
            while index < len(selected) and selected[index][0] - batch_start <= 1:
                group.append(selected[index])
                index += 1
            gap_at = None
            for at, entity_id, state in group:
                values[entity_id] = state
                if entity_id == binding.entity_id:
                    activity_at = at
                if entity_id == binding.online_entity_id:
                    next_online = _binary(state)
                    if next_online is not True:
                        rearm_at = float("inf")
                    elif online is not True:
                        rearm_at = at
                    online = next_online
                if ((entity_id == binding.online_entity_id and _binary(state) is not True)
                        or (entity_id == binding.entity_id and _binary(state) is None)):
                    gap_at = at if gap_at is None else min(gap_at, at)
            at = group[-1][0]
            if gap_at is not None:
                _append(samples, _gap(gap_at))
            if activity_at is not None and (rearm_at is None or activity_at >= rearm_at):
                _append(samples, _sample(binding, values, at))
                last_observed = at
            else:
                _append(samples, _gap(at))
        if run["end"] is not None or run["closed_incorrect"]:
            # An incorrectly ended run's end can be the following startup time.
            # The last actual observation is the conservative end of its coverage.
            close = last_observed if run["closed_incorrect"] else right
            if close is not None:
                _append(samples, _gap(close))
    return samples


def _calculate_snapshot(snapshot, start, end):
    """Only immutable copied Python data enters this executor calculation."""
    for boiler in snapshot["boilers"]:
        boiler["summary"] = summarize(boiler.pop("samples"), start, end,
            short_cycle_seconds=snapshot["short_cycle_seconds"])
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
        self._batch_unsubscribe = None
        self._batch_at = None
        self._batch_gaps = {}
        self._save_task = None
        self._history_task = None
        self._backfill_attempted = set()
        self._awaiting_activity = {}
        self._recovery_after = {}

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
        bindings = discover_sources(self.hass)
        old_ids = {entity for binding in self.bindings.values() for entity in binding.entity_ids}
        for role, binding in bindings.items():
            series = self.series[role]
            if binding.valid and binding.fingerprint != series["fingerprint"]:
                changed = bool(series["fingerprint"])
                self.series[role] = {**_empty_series(), "fingerprint": binding.fingerprint,
                    "source_changed_at": dt_util.utcnow().timestamp() if changed else None,
                    # Entity IDs can be reused by a different signal: old Recorder rows
                    # must not be relabelled as a replacement source's observations.
                    "backfilled": changed}
                self._dirty = True
                self._awaiting_activity.pop(role, None)
                self._recovery_after.pop(role, None)
        self.bindings = bindings
        ids = {entity for binding in bindings.values() for entity in binding.entity_ids}
        if ids != old_ids or self._state_unsubscribe is None:
            if self._state_unsubscribe:
                self._state_unsubscribe()
            self._state_unsubscribe = async_track_state_change_event(self.hass, sorted(ids), self._changed) if ids else None

    @callback
    def _changed(self, event):
        if self.stopped:
            return
        at = _stamp(event.time_fired)
        entity_id, state = event.data["entity_id"], event.data.get("new_state")
        for role, binding in self.bindings.items():
            if entity_id == binding.online_entity_id:
                if _binary(state) is not True:
                    self._awaiting_activity[role] = True
                    self._recovery_after[role] = None
                elif self._awaiting_activity.get(role):
                    self._recovery_after[role] = at
            if ((entity_id == binding.online_entity_id and _binary(state) is not True)
                    or (entity_id == binding.entity_id and (_binary(state) is None or event.data.get("old_state") is None))):
                self._batch_gaps[role] = min(at, self._batch_gaps.get(role, at))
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
        at, gaps = self._batch_at, self._batch_gaps
        self._batch_at, self._batch_gaps = None, {}
        changed = self._capture(at, gaps)
        if changed:
            self._schedule_save()

    @callback
    def _capture(self, at, gaps=None):
        changed = False
        for role, binding in self.bindings.items():
            samples = self.series[role]["samples"]
            previous = samples[-1]["active"] if samples else None
            if gaps and role in gaps:
                _append(samples, _gap(gaps[role]))
                changed = True
            sample = _sample(binding, self.hass.states, at)
            online_state = self.hass.states.get(binding.online_entity_id) if binding.online_entity_id else None
            if not binding.valid or _binary(online_state) is not True:
                self._awaiting_activity[role] = True
                self._recovery_after[role] = None
            elif self._awaiting_activity.get(role):
                recovery = self._recovery_after.get(role)
                if recovery is None:
                    recovery = _stamp(online_state.last_updated)
                    self._recovery_after[role] = recovery
                activity = self.hass.states.get(binding.entity_id)
                reported = getattr(activity, "last_reported", None) or getattr(activity, "last_updated", None)
                if reported is not None and _stamp(reported) >= recovery and sample["active"] is not None:
                    self._awaiting_activity[role] = False
                else:
                    sample = _gap(at)
            _append(samples, sample)
            changed = changed or sample["active"] != previous
            _trim(samples, at)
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
                    if old["fingerprint"] == live["fingerprint"] or live["fingerprint"] is None:
                        restored = deepcopy(old)
                        restored.setdefault("source_changed_at", None)
                        restored.setdefault("backfilled", True)
                        boundary = max(saved["checkpoint"],
                            restored["samples"][-1]["at"] if restored["samples"] else saved["checkpoint"])
                        _append(restored["samples"], _gap(boundary + _EPSILON))
                        for sample in live["samples"]:
                            _append(restored["samples"], sample)
                        self.series[role] = restored
                    elif old["fingerprint"]:
                        live["source_changed_at"] = self.started_at
                        live["backfilled"] = True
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
                envelope = {"schema": 1, "checkpoint": self.checkpoint,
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
            for series in self.series.values():
                _append(series["samples"], _gap(at))
            self.checkpoint = max(self.checkpoint, at)
            self._dirty = True
            self.stopped = True
            if self._state_unsubscribe:
                self._state_unsubscribe()
                self._state_unsubscribe = None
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
        return permissions is not None and all(permissions.check_entity(entity, POLICY_READ)
            for binding in self.bindings.values() for entity in binding.entity_ids)

    def _snapshot_input(self, days):
        if type(days) is not int or days not in (1, 7, 30):
            raise ValueError("Период должен быть 1, 7 или 30 дней")
        end = dt_util.utcnow().timestamp()
        threshold = self.entry.options.get(SHORT_CYCLE_SECONDS, DEFAULT_SHORT_CYCLE_SECONDS)
        if (type(threshold) not in (int, float) or not isfinite(threshold)
                or not 30 <= threshold <= 1800 or int(threshold) != threshold):
            threshold = DEFAULT_SHORT_CYCLE_SECONDS
        boilers = []
        for role, name in _ROLES:
            binding, series = self.bindings[role], self.series[role]
            samples = []
            if binding.valid and not self.storage_blocked:
                first = max(0, bisect_left(series["samples"], end - days * 86400,
                                          key=lambda sample: sample["at"]) - 1)
                samples = [sample.copy() for sample in series["samples"][first:]]
            current = samples[-1] if samples else {"active": None, "modulation": None}
            warnings = list(binding.warnings)
            if binding.reason:
                warnings.append(binding.reason)
            if binding.signal_kind == "activity":
                warnings.append("Измеряется активность контура; отдельный сигнал пламени не найден.")
            if binding.valid and current["active"] is None:
                warnings.append("Нет подтверждённых текущих данных контроллера.")
            if series.get("source_changed_at"):
                warnings.append("Источник изменился: история предыдущего источника не объединяется.")
            if self.history_error:
                warnings.append(self.history_error)
            if self.storage_error:
                warnings.append("Сохранение статистики недоступно: " + self.storage_error)
            boilers.append({"id": role, "name": name, "signal_kind": binding.signal_kind,
                "source": binding.source(), "current": {"active": current["active"], "modulation": current["modulation"]},
                "samples": samples, "warnings": warnings})
        status = ("storage_error" if self.storage_error else "starting" if not self.loaded
                  else "history_unavailable" if self.history_error else "no_sources" if not any(b.valid for b in self.bindings.values())
                  else "partial" if any(b["current"]["active"] is None for b in boilers) else "collecting")
        centre = self.hass.services.has_service("nikas_notifications", "register_source") and self.hass.services.has_service("nikas_notifications", "sync_source")
        snapshot = {"generated_at": datetime.fromtimestamp(end, timezone.utc).isoformat(), "days": days,
            "short_cycle_seconds": threshold, "notification_status": "unsupported" if centre else "unavailable",
            "collection_status": status, "boilers": boilers}
        return snapshot, end - days * 86400, end

    def snapshot(self, days=1):
        """Synchronous internal snapshot; WebSocket uses the executor counterpart."""
        return _calculate_snapshot(*self._snapshot_input(days))

    async def async_snapshot(self, days=1):
        return await self.hass.async_add_executor_job(_calculate_snapshot, *self._snapshot_input(days))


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
        connection.send_result(msg["id"], await manager.async_snapshot(msg.get("days", 1)))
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
