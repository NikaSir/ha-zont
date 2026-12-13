"""Exercise the statistics service with HA boundaries replaced by small doubles."""

from __future__ import annotations

import asyncio
from contextlib import contextmanager
from copy import deepcopy
from datetime import datetime, timedelta, timezone
import importlib
import json
from pathlib import Path
import sys
import tempfile
from types import ModuleType, SimpleNamespace
import unittest

ROOT = Path(__file__).resolve().parents[1]
SERVICE = ROOT / "custom_components/zont_local/boiler_statistics.py"
NOW = 2_000_000.0
MODULATION = "sensor.main_modulation"
RELAY = "binary_sensor.reserve_relay_8"
ONLINE = "binary_sensor.online"


def module(name, **values):
    result = ModuleType(name)
    result.__dict__.update(values)
    sys.modules[name] = result
    return result


class State:
    def __init__(self, value, at, **attributes):
        self.state = value
        self.attributes = attributes
        self.last_updated = datetime.fromtimestamp(at, timezone.utc)
        self.last_changed = self.last_updated
        self.last_reported = self.last_updated


def modulation(value, at):
    return State(value, at, unit_of_measurement="%")


def registry_entry(entity_id, original_name, unique_id, *, controller="one"):
    return SimpleNamespace(entity_id=entity_id, original_name=original_name,
        name=None, unique_id=unique_id, id=unique_id, platform="zont_ha",
        config_entry_id="upstream-" + controller, device_id="controller-" + controller,
        disabled_by=None, original_device_class=None)


class FakeStore:
    """The actual persistence boundary: serialized bytes, including silent failure."""

    def __init__(self, hass, version, key, **kwargs):
        self.hass, self.version, self.key = hass, version, key
        self.path = str(Path(hass.config_dir) / ".storage" / key)

    async def async_save(self, data):
        if self.hass.drop_writes:
            return  # HA Store logs write failures rather than raising them.
        if self.hass.write_gate is not None:
            gate, self.hass.write_gate = self.hass.write_gate, None
            self.hass.write_started.set()
            async def finish_executor_write():
                await gate.wait()
                await self.async_save(data)
            write = asyncio.create_task(finish_executor_write())
            self.hass.detached_writes.append(write)
            # A running executor write survives cancellation of its awaiter.
            await asyncio.shield(write)
            return
        path = Path(self.path)
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(json.dumps({"version": self.version, "minor_version": 1,
                                   "key": self.key, "data": data}), encoding="utf-8")


class FakeBus:
    def __init__(self):
        self.listeners = []

    def async_listen(self, event_type, action):
        item = (event_type, action)
        self.listeners.append(item)
        return lambda: self.listeners.remove(item) if item in self.listeners else None

    async_listen_once = async_listen


class FakeRecorder:
    def __init__(self, hass):
        self.hass = hass
        self.async_db_ready = asyncio.get_running_loop().create_future()
        self.async_db_ready.set_result(True)
        self.before_read = None
        self.read_count = 0

    def async_get_commit_future(self):
        return None

    async def async_add_executor_job(self, target, *args):
        self.read_count += 1
        if self.before_read:
            action, self.before_read = self.before_read, None
            action()
        return target(*args)


class StrictStates(dict):
    def get(self, entity_id, default=None):
        return super().get(entity_id.lower(), default)


class FakeHass:
    def __init__(self, directory):
        self.config_dir = directory
        self.now = NOW
        self.data = {}
        self.state = "running"
        self.loop = asyncio.get_running_loop()
        self.bus = FakeBus()
        self.states = StrictStates()
        self.registry = SimpleNamespace(entities={})
        self.state_listeners, self.report_listeners = [], []
        self.heartbeats, self.delayed = [], []
        self.tasks = set()
        self.commands = []
        self.drop_writes = False
        self.write_gate = None
        self.write_started = asyncio.Event()
        self.detached_writes = []
        self.history = {}
        self.runs = []
        self.history_error = None
        self.before_executor = None
        self.recorder = FakeRecorder(self)
        self.services = SimpleNamespace(has_service=lambda *_args: False)

    def async_create_task(self, coroutine, *args, **kwargs):
        task = asyncio.create_task(coroutine)
        self.tasks.add(task)
        task.add_done_callback(self.tasks.discard)
        return task

    async def async_add_executor_job(self, target, *args):
        if self.before_executor is not None:
            action, self.before_executor = self.before_executor, None
            action()
        return target(*args)

    async def drain(self):
        while self.tasks:
            await asyncio.gather(*tuple(self.tasks))

    def add(self, entity_id, name, unique_id, state, *, controller="one", **attributes):
        self.registry.entities[entity_id] = registry_entry(entity_id, name, unique_id,
                                                         controller=controller)
        self.registry.entities[entity_id].unit_of_measurement = attributes.get("unit_of_measurement")
        self.registry.entities[entity_id].original_device_class = attributes.get("device_class")
        self.states[entity_id] = State(state, self.now, **attributes)

    def emit(self, entity_id, value, *, at=None, **attributes):
        if at is not None:
            self.now = at
        old = self.states.get(entity_id)
        new = State(value, self.now, **{**(old.attributes if old else {}), **attributes})
        unchanged = old is not None and old.state == value and old.attributes == new.attributes
        if old is not None and old.state == value:
            new.last_changed = old.last_changed
        if unchanged:
            new.last_updated = old.last_updated
            data = {"old_last_reported": old.last_reported, "last_reported": new.last_reported}
            listeners = self.report_listeners
        else:
            data = {"old_state": old}
            listeners = self.state_listeners
        self.states[entity_id] = new
        event = SimpleNamespace(data={**data, "entity_id": entity_id, "new_state": new},
                                time_fired=new.last_reported)
        for ids, action in tuple(listeners):
            if entity_id in ids:
                action(event)

    async def flush(self):
        for item in tuple(self.delayed):
            if item in self.delayed:
                self.delayed.remove(item)
                item(datetime.fromtimestamp(self.now, timezone.utc))
        await self.drain()

    async def heartbeat(self, at):
        self.now = at
        for action in tuple(self.heartbeats):
            action(datetime.fromtimestamp(self.now, timezone.utc))
        await self.flush()


class Entry:
    entry_id = "statistics-entry"

    def __init__(self):
        self.options = {}

    def async_create_background_task(self, hass, coroutine, name):
        return hass.async_create_task(coroutine, name)


def install_ha(hass):
    """Only replace external HA APIs; the calculation engine stays real."""
    module("homeassistant")
    module("homeassistant.components")
    module("homeassistant.helpers")
    module("homeassistant.auth")
    module("homeassistant.auth.permissions")
    module("homeassistant.auth.permissions.const", POLICY_READ="read")
    module("homeassistant.const", EVENT_HOMEASSISTANT_STOP="homeassistant_stop",
           EVENT_STATE_CHANGED="state_changed")
    module("homeassistant.core", callback=lambda function: function,
           CoreState=SimpleNamespace(stopping="stopping"))
    module("homeassistant.helpers.storage", Store=FakeStore)
    module("homeassistant.helpers.entity_registry", async_get=lambda _: hass.registry,
           EVENT_ENTITY_REGISTRY_UPDATED="entity_registry_updated")
    module("homeassistant.util")
    module("homeassistant.util.dt", utcnow=lambda: datetime.fromtimestamp(hass.now, timezone.utc),
           as_utc=lambda value: value.replace(tzinfo=timezone.utc) if value.tzinfo is None else value.astimezone(timezone.utc),
           utc_from_timestamp=lambda value: datetime.fromtimestamp(value, timezone.utc))

    def track(listeners):
        def register(_hass, ids, action):
            item = ({ids} if isinstance(ids, str) else set(ids), action)
            listeners.append(item)
            return lambda: listeners.remove(item) if item in listeners else None
        return register

    def track_time(_hass, action, interval, **kwargs):
        hass.heartbeats.append(action)
        return lambda: hass.heartbeats.remove(action) if action in hass.heartbeats else None

    def later(_hass, delay, action):
        hass.delayed.append(action)
        return lambda: hass.delayed.remove(action) if action in hass.delayed else None

    def started(_hass, action):
        action(hass)
        return lambda: None

    module("homeassistant.helpers.event", async_track_state_change_event=track(hass.state_listeners),
           async_track_state_report_event=track(hass.report_listeners),
           async_track_time_interval=track_time, async_call_later=later)
    module("homeassistant.helpers.start", async_at_started=started)
    module("homeassistant.components.websocket_api",
           websocket_command=lambda schema: lambda function: function,
           async_response=lambda function: function,
           async_register_command=lambda _hass, command: hass.commands.append(command))
    module("voluptuous", Required=lambda key, **kwargs: key,
           Optional=lambda key, **kwargs: key, In=lambda values: values)

    def history(_hass, start, end, entity_ids, **kwargs):
        if hass.history_error:
            raise hass.history_error
        return deepcopy(hass.history)

    recorder_history = module("homeassistant.components.recorder.history", get_significant_states=history)
    module("homeassistant.components.recorder", history=recorder_history)
    class Column:
        def __lt__(self, other): return self
        def __gt__(self, other): return self
        def is_(self, other): return self
        def asc(self): return self
    module("homeassistant.components.recorder.db_schema",
           RecorderRuns=SimpleNamespace(start=Column(), end=Column()))
    class Query:
        def filter(self, *args): return self
        def order_by(self, *args): return self
        def all(self): return hass.runs
    @contextmanager
    def session_scope(**kwargs):
        yield SimpleNamespace(query=lambda *args: Query())
    module("homeassistant.helpers.recorder", get_instance=lambda _: hass.recorder,
           session_scope=session_scope)
    module("sqlalchemy", or_=lambda *args: args)


class ServiceTests(unittest.IsolatedAsyncioTestCase):
    async def asyncSetUp(self):
        self.assertTrue(SERVICE.exists(), "Persistent boiler statistics service is missing")
        self.directory = tempfile.TemporaryDirectory()
        self.addCleanup(self.directory.cleanup)
        self.hass = FakeHass(self.directory.name)
        install_ha(self.hass)
        self.entry = Entry()
        self.hass.add("binary_sensor.main", "Основной Состояние", "main_boiler", "off", device_class="heat")
        self.hass.add("binary_sensor.reserve", "Резервный Состояние", "reserve_boiler", "off", device_class="heat")
        self.hass.add(ONLINE, "Связь с контроллером", "controller_online", "on", device_class="connectivity")
        self.hass.add(MODULATION, "еBUS Основной №2 Модуляция", "main_modulation", "0", unit_of_measurement="%")
        self.hass.add(RELAY, "ZONT Реле 8", self.entry.entry_id + "_relay_8", "off")
        self.hass.registry.entities[RELAY].platform = "zont_local"
        self.hass.registry.entities[RELAY].config_entry_id = self.entry.entry_id
        self.hass.registry.entities[RELAY].device_id = None
        sys.path.insert(0, str(ROOT / "custom_components"))
        sys.modules.pop("zont_local.boiler_statistics", None)
        self.service = importlib.import_module("zont_local.boiler_statistics")
        self.service.MAIN_MODULATION_ENTITY = MODULATION
        self.manager = None

    async def asyncTearDown(self):
        if self.manager is not None:
            await self.service.async_unload_statistics(self.hass)

    async def start(self):
        await self.service.async_setup_statistics(self.hass, self.entry)
        await self.hass.drain()
        self.manager = self.hass.data["zont_local"]["boiler_statistics"]
        return self.manager

    def main(self):
        return self.manager.snapshot(1)["boilers"][0]

    def reserve(self):
        return self.manager.snapshot(1)["boilers"][1]

    def recorder_run(self, start, end=None, crashed=False):
        stamp = lambda value: datetime.fromtimestamp(value, timezone.utc)
        return SimpleNamespace(start=stamp(start), end=stamp(end) if end is not None else None,
                               closed_incorrect=crashed)

    async def report(self, entity_id, value, at, **attributes):
        self.hass.emit(entity_id, value, at=at, **attributes)
        await self.hass.flush()

    async def test_unavailable_online_never_turns_stale_circuit_state_into_runtime(self):
        self.hass.states[ONLINE].state = "off"
        self.hass.states["binary_sensor.main"].state = "on"
        self.hass.states[MODULATION].state = "50"
        await self.start()
        await self.hass.heartbeat(NOW + 60)
        boiler = self.main()
        self.assertEqual(boiler["signal_kind"], "ebus_modulation")
        self.assertIsNone(boiler["current"]["active"])
        self.assertIsNone(boiler["summary"]["activations"])
        self.assertEqual(boiler["summary"]["known_seconds"], 0)
        self.assertIs(self.reserve()["current"]["active"], False)

    async def test_same_poll_disconnect_is_batched_before_activation_is_decided(self):
        await self.start()
        self.hass.emit(MODULATION, "45", at=NOW + 10)
        self.hass.emit(ONLINE, "off", at=NOW + 10.4)
        await self.hass.flush()
        self.hass.emit(ONLINE, "on", at=NOW + 50)
        self.hass.emit(MODULATION, "45", at=NOW + 50)
        await self.hass.flush()
        await self.report(MODULATION, "0", NOW + 70)
        await self.report(MODULATION, "45", NOW + 100)
        await self.hass.heartbeat(NOW + 120)
        summary = self.main()["summary"]
        self.assertEqual(summary["activations"], 1)
        self.assertEqual(summary["completed_cycles"], 0)
        self.assertAlmostEqual(summary["active_seconds"], 40, places=3)

    async def test_disconnect_and_recovery_within_batch_still_break_cycle(self):
        await self.start()
        await self.report(MODULATION, "45", NOW + 10)
        self.hass.emit(ONLINE, "off", at=NOW + 20)
        self.hass.emit(ONLINE, "on", at=NOW + 20.5)
        await self.hass.flush()
        await self.report(MODULATION, "0", NOW + 60)
        await self.hass.heartbeat(NOW + 61)
        self.assertEqual(self.main()["summary"]["completed_cycles"], 0)

    async def test_reconnect_does_not_arm_cached_off_before_fresh_activity_arrives(self):
        await self.start()
        await self.report(ONLINE, "off", NOW + 10)
        await self.report(ONLINE, "on", NOW + 20)
        self.assertIsNone(self.main()["current"]["active"])
        await self.report(MODULATION, "45", NOW + 25)
        await self.hass.heartbeat(NOW + 60)
        self.assertEqual(self.main()["summary"]["activations"], 0)
        self.assertEqual(self.main()["summary"]["active_seconds"], 35)

    async def test_historical_reconnect_waits_for_fresh_activity_observation(self):
        self.hass.history = {
            MODULATION: [modulation("0", NOW - 100), modulation("45", NOW - 25)],
            ONLINE: [State("on", NOW - 100), State("off", NOW - 90), State("on", NOW - 30)],
        }
        self.hass.runs = [self.recorder_run(NOW - 200)]
        await self.start()
        self.assertEqual(self.main()["summary"]["activations"], 0)
        self.assertAlmostEqual(self.main()["summary"]["active_seconds"], 25, places=3)

    async def test_recorder_same_poll_disconnect_does_not_create_an_activation(self):
        self.hass.history = {
            MODULATION: [modulation("0", NOW - 80), modulation("45", NOW - 60),
                         modulation("45", NOW - 35), modulation("0", NOW - 10)],
            ONLINE: [State("on", NOW - 80), State("off", NOW - 59.6), State("on", NOW - 40)],
        }
        self.hass.runs = [self.recorder_run(NOW - 100)]
        await self.start()
        summary = self.main()["summary"]
        self.assertEqual(summary["activations"], 0)
        self.assertEqual(summary["completed_cycles"], 0)
        self.assertAlmostEqual(summary["active_seconds"], 25, places=3)

    async def test_ambiguous_controller_sources_are_not_silently_selected(self):
        self.hass.add("binary_sensor.second_online", "Связь с контроллером", "another_online", "on", device_class="connectivity")
        await self.start()
        await self.hass.heartbeat(NOW + 60)
        boiler = self.main()
        self.assertIsNone(boiler["source"]["online_entity_id"])
        self.assertIsNone(boiler["summary"]["activations"])
        self.assertTrue(boiler["source"]["reason"])

    async def test_online_from_another_controller_cannot_authorize_activity(self):
        self.hass.registry.entities[ONLINE].device_id = "controller-two"
        self.hass.registry.entities[ONLINE].config_entry_id = "upstream-two"
        await self.start()
        await self.hass.heartbeat(NOW + 60)
        self.assertIsNone(self.main()["source"]["online_entity_id"])
        self.assertEqual(self.main()["summary"]["known_seconds"], 0)

    async def test_overview_sources_measure_two_independent_cycles_and_ignore_contours(self):
        self.hass.states["binary_sensor.main"].state = "on"
        self.hass.states["binary_sensor.reserve"].state = "on"
        await self.start()
        self.assertEqual(self.main()["current"], {"active": False, "modulation": 0})
        self.assertEqual(self.reserve()["current"], {"active": False, "modulation": None})
        await self.report(MODULATION, "1,5", NOW + 10)
        await self.report(RELAY, "on", NOW + 20)
        await self.report(MODULATION, "60", NOW + 30)
        await self.report(MODULATION, "0", NOW + 50)
        await self.report(RELAY, "off", NOW + 65)
        await self.hass.heartbeat(NOW + 80)
        gas, electric = self.manager.snapshot(1)["boilers"]
        self.assertEqual((gas["signal_kind"], electric["signal_kind"]), ("ebus_modulation", "relay_8"))
        self.assertEqual((gas["source"]["entity_id"], electric["source"]["entity_id"]), (MODULATION, RELAY))
        for boiler, expected in ((gas, 40), (electric, 45)):
            summary = boiler["summary"]
            self.assertEqual(summary["activations"], 1)
            self.assertEqual(summary["completed_cycles"], 1)
            self.assertEqual(summary["active_seconds"], expected)
            self.assertEqual(summary["mean_cycle_seconds"], expected)
            self.assertAlmostEqual(summary["known_seconds"], 80, places=3)
        self.assertEqual(gas["summary"]["modulation_percent"], 30.75)
        self.assertIsNone(electric["summary"]["modulation_percent"])

    async def test_reports_in_one_batch_keep_each_confirmed_transition(self):
        await self.start()
        for offset, gas, electric in ((10, "45", "on"), (10.4, "0", "off"),
                                      (10.5, "30", "on"), (10.8, "0", "off")):
            self.hass.emit(MODULATION, gas, at=NOW + offset)
            self.hass.emit(RELAY, electric, at=NOW + offset)
        await self.hass.flush()
        await self.hass.heartbeat(NOW + 20)
        for boiler in self.manager.snapshot(1)["boilers"]:
            with self.subTest(role=boiler["id"]):
                summary = boiler["summary"]
                self.assertEqual(summary["activations"], 2)
                self.assertEqual(summary["completed_cycles"], 2)
                self.assertAlmostEqual(summary["active_seconds"], 0.7, places=3)

    async def test_missing_eight_never_binds_a_similar_relay_or_contour(self):
        for suffix, unique_id, config_entry in (
            ("7", self.entry.entry_id + "_relay_7", self.entry.entry_id),
            ("other", "other-entry_relay_8", "other-entry"),
            ("foreign", self.entry.entry_id + "_relay_8", "other-entry"),
        ):
            self.hass.add("binary_sensor.relay_" + suffix, "ZONT Реле 8", unique_id, "on")
            entity = self.hass.registry.entities["binary_sensor.relay_" + suffix]
            entity.platform = "zont_local"
            entity.config_entry_id = config_entry
        self.hass.registry.entities[RELAY].disabled_by = "user"
        self.hass.states["binary_sensor.reserve"].state = "on"
        await self.start()
        await self.hass.heartbeat(NOW + 30)
        boiler = self.reserve()
        self.assertEqual(boiler["signal_kind"], "relay_8")
        self.assertIsNone(boiler["source"]["entity_id"])
        self.assertIsNone(boiler["current"]["active"])
        self.assertEqual(boiler["summary"]["known_seconds"], 0)

    async def test_restart_preserves_previous_cycle_but_excludes_offline_gap(self):
        await self.start()
        for at, state in ((NOW + 10, "45"), (NOW + 70, "0")):
            await self.report(MODULATION, state, at)
        await self.hass.heartbeat(NOW + 80)
        await self.service.async_unload_statistics(self.hass)
        self.hass.now = NOW + 680
        self.hass.states[MODULATION] = modulation("45", self.hass.now)
        self.hass.states[RELAY] = State("off", self.hass.now)
        await self.start()
        await self.hass.heartbeat(NOW + 740)
        summary = self.main()["summary"]
        self.assertEqual(summary["activations"], 1)
        self.assertEqual(summary["completed_cycles"], 1)
        self.assertAlmostEqual(summary["active_seconds"], 120, places=3)
        self.assertLessEqual(summary["known_seconds"], 141)

    async def test_source_replacement_keeps_prior_summary_and_starts_a_new_baseline(self):
        await self.start()
        await self.report(MODULATION, "45", NOW + 10)
        await self.report(MODULATION, "0", NOW + 50)
        await self.hass.heartbeat(NOW + 60)
        old = self.hass.registry.entities[MODULATION]
        old.unique_id, old.id = "replacement_modulation", "replacement-registry-id"
        self.hass.states[MODULATION] = modulation("45", NOW + 100)
        await self.hass.heartbeat(NOW + 100)
        await self.hass.heartbeat(NOW + 160)
        boiler = self.main()
        summary = boiler["summary"]
        self.assertEqual(summary["activations"], 0)
        self.assertAlmostEqual(summary["active_seconds"], 60, places=3)
        archive, = boiler["previous_sources"]
        self.assertEqual(archive["signal_kind"], "ebus_modulation")
        self.assertEqual(archive["summary"]["activations"], 1)
        self.assertEqual(archive["summary"]["completed_cycles"], 1)
        self.assertEqual(archive["summary"]["active_seconds"], 40)
        self.assertEqual(self.hass.recorder.read_count, 1)

    async def test_missing_modulation_keeps_completed_history_but_adds_no_runtime(self):
        await self.start()
        await self.report(MODULATION, "45", NOW + 10)
        await self.report(MODULATION, "0", NOW + 50)
        del self.hass.states[MODULATION]
        self.hass.registry.entities[MODULATION].disabled_by = "user"
        self.hass.states["binary_sensor.main"].state = "on"
        await self.hass.heartbeat(NOW + 60)
        await self.hass.heartbeat(NOW + 120)
        boiler = self.main()
        self.assertEqual(boiler["summary"]["activations"], 1)
        self.assertEqual(boiler["summary"]["active_seconds"], 40)
        self.assertIsNone(boiler["current"]["active"])
        self.assertIsNone(boiler["current"]["modulation"])

    async def test_unchanged_reports_extend_coverage_but_staleness_caps_it(self):
        await self.start()
        for at in (NOW + 90, NOW + 180):
            self.hass.emit(MODULATION, "0", at=at)
            self.hass.emit(RELAY, "off", at=at)
            await self.hass.flush()
        self.assertEqual(self.hass.states[MODULATION].last_updated.timestamp(), NOW)
        self.assertEqual(self.hass.states[MODULATION].last_reported.timestamp(), NOW + 180)
        await self.hass.heartbeat(NOW + 330)
        for boiler in self.manager.snapshot(1)["boilers"]:
            self.assertIsNone(boiler["current"]["active"])
            self.assertEqual(boiler["summary"]["active_seconds"], 0)
            self.assertAlmostEqual(boiler["summary"]["known_seconds"], 300, places=3)

    async def test_active_duration_is_capped_between_heartbeats_and_expired_off_is_not_a_cycle(self):
        await self.start()
        self.hass.emit(MODULATION, "45", at=NOW + 10)
        self.hass.emit(RELAY, "on", at=NOW + 10)
        await self.hass.flush()
        self.hass.now = NOW + 130
        for boiler in self.manager.snapshot(1)["boilers"]:
            self.assertIs(boiler["current"]["active"], True)
        self.hass.now = NOW + 131
        for boiler in self.manager.snapshot(1)["boilers"]:
            self.assertIsNone(boiler["current"]["active"])
            self.assertEqual(boiler["summary"]["active_seconds"], 120)
        self.hass.emit(MODULATION, "0", at=NOW + 170)
        self.hass.emit(RELAY, "off", at=NOW + 170)
        await self.hass.flush()
        await self.hass.heartbeat(NOW + 180)
        for boiler in self.manager.snapshot(1)["boilers"]:
            summary = boiler["summary"]
            self.assertEqual(summary["activations"], 1)
            self.assertEqual(summary["completed_cycles"], 0)
            self.assertEqual(summary["active_seconds"], 120)

    async def test_first_active_report_after_unobserved_expiry_does_not_count_a_start(self):
        await self.start()
        self.hass.emit(MODULATION, "45", at=NOW + 180)
        self.hass.emit(RELAY, "on", at=NOW + 180)
        await self.hass.flush()
        await self.hass.heartbeat(NOW + 225)
        for boiler in self.manager.snapshot(1)["boilers"]:
            with self.subTest(role=boiler["id"]):
                self.assertIs(boiler["current"]["active"], True)
                self.assertEqual(boiler["summary"]["activations"], 0)
                self.assertEqual(boiler["summary"]["completed_cycles"], 0)
                self.assertAlmostEqual(boiler["summary"]["active_seconds"], 45, places=3)
                self.assertAlmostEqual(boiler["summary"]["known_seconds"], 165, places=3)

    async def test_bad_values_and_restored_states_break_cycle_continuity(self):
        await self.start()
        invalid_values = ("unavailable", "unknown", "NaN", "inf", "-1", "101")
        for offset, value in enumerate(invalid_values, start=1):
            with self.subTest(modulation=value):
                await self.report(MODULATION, value, NOW + offset)
                self.assertIsNone(self.main()["current"]["active"])
        await self.report(MODULATION, "50", NOW + 20, unit_of_measurement="W")
        self.assertIsNone(self.main()["current"]["active"])
        self.hass.emit(MODULATION, "50", at=NOW + 30, unit_of_measurement="%", restored=True)
        self.hass.emit(RELAY, "on", at=NOW + 30, restored=True)
        await self.hass.flush()
        for boiler in self.manager.snapshot(1)["boilers"]:
            self.assertIsNone(boiler["current"]["active"])
        await self.report(RELAY, "unavailable", NOW + 35, restored=False)
        await self.report(MODULATION, "50", NOW + 40, restored=False)
        await self.report(RELAY, "on", NOW + 40)
        await self.hass.heartbeat(NOW + 60)
        for boiler in self.manager.snapshot(1)["boilers"]:
            self.assertIs(boiler["current"]["active"], True)
            self.assertEqual(boiler["summary"]["activations"], 0)
            self.assertAlmostEqual(boiler["summary"]["active_seconds"], 20, places=3)

    async def test_future_states_do_not_establish_coverage_early(self):
        self.hass.states[MODULATION] = modulation("45", NOW + 100)
        self.hass.states[RELAY] = State("on", NOW + 100)
        await self.start()
        await self.hass.heartbeat(NOW + 60)
        for boiler in self.manager.snapshot(1)["boilers"]:
            self.assertIsNone(boiler["current"]["active"])
            self.assertEqual(boiler["summary"]["known_seconds"], 0)

    async def test_v1_archive_preserves_its_old_totals_and_is_migrated_once(self):
        path = Path(self.directory.name) / ".storage" / f"zont_local.boiler_statistics.{self.entry.entry_id}"
        path.parent.mkdir()
        def old_series(fingerprint, observations):
            return {"fingerprint": fingerprint, "source_changed_at": None, "backfilled": True,
                    "samples": [{"at": NOW + offset, "active": active, "modulation": None, "mode": None}
                                for offset, active in observations]}

        envelope = {"version": 1, "minor_version": 1, "key": path.name,
                    "data": {"schema": 1, "checkpoint": NOW - 200, "boilers": {
                        "main": old_series("a" * 64, [(-400, False), (-360, True), (-300, False), (-200, False)]),
                        "reserve": old_series("b" * 64, [(-350, False), (-310, True), (-250, False), (-200, False)]),
                    }}}
        path.write_text(json.dumps(envelope), encoding="utf-8")
        self.hass.states[MODULATION].state = "45"
        self.hass.states[RELAY].state = "on"
        await self.start()
        await self.hass.heartbeat(NOW + 60)
        for boiler in self.manager.snapshot(1)["boilers"]:
            with self.subTest(role=boiler["id"]):
                self.assertEqual(boiler["summary"]["activations"], 0)
                self.assertAlmostEqual(boiler["summary"]["active_seconds"], 60, places=3)
                archive, = boiler["previous_sources"]
                self.assertEqual(archive["signal_kind"], "legacy")
                self.assertAlmostEqual(archive["ended_at"], NOW - 200, places=3)
                self.assertEqual(archive["summary"]["activations"], 1)
                self.assertEqual(archive["summary"]["completed_cycles"], 1)
                self.assertEqual(archive["summary"]["active_seconds"], 60)
        self.assertEqual(self.hass.recorder.read_count, 0)
        self.assertEqual(json.loads(path.read_text(encoding="utf-8"))["data"]["schema"], 2)

        await self.service.async_unload_statistics(self.hass)
        self.hass.now = NOW + 300
        self.hass.registry.entities[RELAY].disabled_by = "user"
        await self.start()
        self.assertIsNone(self.reserve()["current"]["active"])
        for boiler in self.manager.snapshot(1)["boilers"]:
            archive, = boiler["previous_sources"]
            self.assertEqual(archive["summary"]["activations"], 1)
            self.assertEqual(archive["summary"]["active_seconds"], 60)
        self.assertEqual(self.hass.recorder.read_count, 0)
        results = []
        connection = SimpleNamespace(user=SimpleNamespace(is_admin=False,
            permissions=SimpleNamespace(check_entity=lambda *_args: True)),
            send_result=lambda _id, result: results.append(result))
        await self.service.statistics_command(self.hass, connection, {"id": 1})
        self.assertEqual(results[-1]["boilers"][0]["previous_sources"], [])
        connection.user.is_admin = True
        await self.service.statistics_command(self.hass, connection, {"id": 2})
        self.assertEqual(len(results[-1]["boilers"][0]["previous_sources"]), 1)
        await self.hass.heartbeat(NOW + 2 * 86400)
        self.assertEqual(self.main()["previous_sources"], [])
        archive, = self.manager.snapshot(7)["boilers"][0]["previous_sources"]
        self.assertEqual(archive["summary"]["active_seconds"], 60)
        await self.hass.heartbeat(NOW + 32 * 86400)
        stored = json.loads(path.read_text(encoding="utf-8"))["data"]
        self.assertEqual(stored["boilers"]["main"]["previous_sources"], [])

    async def test_same_timestamp_gap_is_inside_saved_checkpoint_before_restart(self):
        await self.start()
        self.hass.emit(ONLINE, "off", at=NOW + 10)
        self.hass.emit(ONLINE, "on", at=NOW + 10)
        self.hass.emit(MODULATION, "45", at=NOW + 10)
        await self.hass.flush()
        path = next((Path(self.directory.name) / ".storage").iterdir())
        saved = path.read_text()
        envelope = json.loads(saved)["data"]
        self.assertGreaterEqual(envelope["checkpoint"], envelope["boilers"]["main"]["samples"][-1]["at"])
        await self.service.async_unload_statistics(self.hass)
        path.write_text(saved)  # Simulate the last committed checkpoint before a crash.
        self.hass.now = NOW + 1000
        self.hass.states[MODULATION] = modulation("45", self.hass.now)
        await self.start()
        await self.hass.heartbeat(NOW + 1060)
        self.assertLess(self.main()["summary"]["active_seconds"], 61)

    async def test_first_backfill_does_not_extend_seed_to_full_requested_window(self):
        start = NOW - 31 * 86400
        self.hass.history = {
            MODULATION: [modulation("0", start), modulation("0", NOW - 300),
                         modulation("50", NOW - 240), modulation("0", NOW - 125)],
            ONLINE: [State("on", start)],
        }
        self.hass.runs = [self.recorder_run(start - 100)]
        await self.start()
        summary = self.main()["summary"]
        self.assertEqual(summary["activations"], 1)
        self.assertEqual(summary["completed_cycles"], 1)
        self.assertLessEqual(summary["known_seconds"], 301)
        self.assertEqual(summary["active_seconds"], 115)

    async def test_sparse_recorder_data_cannot_confirm_runtime_or_cycles_through_expiry(self):
        self.hass.history = {
            MODULATION: [modulation("0", NOW - 500), modulation("50", NOW - 450),
                         modulation("0", NOW - 200)],
            ONLINE: [State("on", NOW - 500)],
            RELAY: [State("off", NOW - 500), State("on", NOW - 450), State("off", NOW - 200)],
        }
        self.hass.runs = [self.recorder_run(NOW - 600)]
        await self.start()
        for boiler in self.manager.snapshot(1)["boilers"]:
            with self.subTest(role=boiler["id"]):
                summary = boiler["summary"]
                self.assertEqual(summary["activations"], 1)
                self.assertEqual(summary["completed_cycles"], 0)
                self.assertAlmostEqual(summary["active_seconds"], 120, places=3)
                self.assertAlmostEqual(summary["known_seconds"], 290, places=3)

    async def test_recorder_restart_boundary_breaks_an_apparent_off_to_on_edge(self):
        self.hass.history = {
            MODULATION: [modulation("0", NOW - 600), modulation("45", NOW - 100)],
            ONLINE: [State("on", NOW - 600), State("on", NOW - 100)],
        }
        self.hass.runs = [
            self.recorder_run(NOW - 1000, NOW - 500),
            self.recorder_run(NOW - 110),
        ]
        self.hass.states[MODULATION].state = "45"
        await self.start()
        summary = self.main()["summary"]
        self.assertEqual(summary["activations"], 0)
        self.assertLessEqual(summary["known_seconds"], 201)

    async def test_history_failure_keeps_live_collection_and_explicit_error(self):
        self.hass.history_error = RuntimeError("Recorder offline")
        with self.assertLogs("zont_local.boiler_statistics", level="WARNING"):
            await self.start()
        await self.hass.heartbeat(NOW + 60)
        snapshot = self.manager.snapshot(1)
        self.assertEqual(snapshot["collection_status"], "history_unavailable")
        self.assertGreater(snapshot["boilers"][0]["summary"]["known_seconds"], 0)

    async def test_failed_backfill_retries_once_on_next_load(self):
        self.hass.history_error = RuntimeError("Recorder offline")
        with self.assertLogs("zont_local.boiler_statistics", level="WARNING"):
            await self.start()
        for offset in (60, 120, 180):
            await self.hass.heartbeat(NOW + offset)
        self.assertEqual(self.hass.recorder.read_count, 1,
                         "A failed bootstrap must not query Recorder every heartbeat")
        await self.service.async_unload_statistics(self.hass)
        self.hass.history_error = None
        self.hass.now = NOW + 240
        self.hass.states[MODULATION] = modulation("0", self.hass.now)
        self.hass.states[RELAY] = State("off", self.hass.now)
        self.hass.history = {
            MODULATION: [modulation("0", NOW - 300), modulation("50", NOW - 240),
                         modulation("0", NOW - 125)],
            ONLINE: [State("on", NOW - 300)],
        }
        self.hass.runs = [self.recorder_run(NOW - 600)]
        await self.start()
        self.assertEqual(self.hass.recorder.read_count, 2,
                         "Reload must retry the previously failed history bootstrap")
        summary = self.main()["summary"]
        self.assertEqual(summary["activations"], 1)
        self.assertEqual(summary["completed_cycles"], 1)
        self.assertEqual(summary["active_seconds"], 115)
        self.assertEqual(self.manager.snapshot(1)["collection_status"], "collecting")
        for offset in (300, 360):
            await self.hass.heartbeat(NOW + offset)
        self.assertEqual(self.hass.recorder.read_count, 2)

    async def test_websocket_requires_permission_to_both_operating_sources(self):
        await self.start()
        results, errors = [], []
        connection = SimpleNamespace(user=SimpleNamespace(is_admin=False,
            permissions=SimpleNamespace()),
            send_result=lambda *args: results.append(args), send_error=lambda *args: errors.append(args))
        for denied in (MODULATION, ONLINE, RELAY):
            connection.user.permissions.check_entity = lambda entity, policy: entity != denied
            await self.service.statistics_command(self.hass, connection, {"id": 1, "days": 1})
        self.assertFalse(results)
        self.assertEqual([error[1] for error in errors], ["unauthorized"] * 3)
        connection.user.permissions.check_entity = lambda *_args: True
        await self.service.statistics_command(self.hass, connection, {"id": 2, "days": 7})
        self.assertEqual(results[0][1]["days"], 7)

    async def test_corrupt_storage_is_not_replaced_with_an_empty_success(self):
        await self.start()
        await self.service.async_unload_statistics(self.hass)
        files = list((Path(self.directory.name) / ".storage").iterdir())
        self.assertEqual(len(files), 1)
        files[0].write_text("{broken", encoding="utf-8")
        with self.assertLogs("zont_local.boiler_statistics", level="ERROR"):
            await self.start()
        await self.hass.heartbeat(NOW + 60)
        self.assertEqual(self.manager.snapshot(1)["collection_status"], "storage_error")
        self.assertEqual(files[0].read_text(encoding="utf-8"), "{broken")

    async def test_malformed_storage_containers_fail_closed_and_preserve_file(self):
        await self.start()
        await self.service.async_unload_statistics(self.hass)
        path = next((Path(self.directory.name) / ".storage").iterdir())
        original = json.loads(path.read_text())
        invalid_boilers = deepcopy(original)
        invalid_boilers["data"]["boilers"] = []
        missing_data = {key: value for key, value in original.items() if key != "data"}
        null_data = {**original, "data": None}
        for invalid in (invalid_boilers, missing_data, null_data):
            with self.subTest(envelope=invalid):
                serialized = json.dumps(invalid)
                path.write_text(serialized)
                try:
                    with self.assertLogs("zont_local.boiler_statistics", level="ERROR"):
                        await self.start()
                    await self.hass.heartbeat(self.hass.now + 60)
                    self.assertEqual(self.manager.snapshot(1)["collection_status"], "storage_error")
                    self.assertEqual(path.read_text(), serialized)
                finally:
                    await self.service.async_unload_statistics(self.hass)

    async def test_failed_write_is_visible_and_can_recover(self):
        await self.start()
        self.hass.drop_writes = True
        with self.assertLogs("zont_local.boiler_statistics", level="ERROR"):
            await self.hass.heartbeat(NOW + 60)
        self.assertEqual(self.manager.snapshot(1)["collection_status"], "storage_error")
        self.hass.drop_writes = False
        await self.hass.heartbeat(NOW + 120)
        self.assertNotEqual(self.manager.snapshot(1)["collection_status"], "storage_error")

    async def test_setup_is_singleton_and_unload_removes_collectors(self):
        await self.start()
        await self.service.async_setup_statistics(self.hass, self.entry)
        self.assertEqual(len(self.hass.heartbeats), 1)
        self.assertEqual(len(self.hass.commands), 1)
        await self.service.async_unload_statistics(self.hass)
        self.assertFalse(self.hass.heartbeats)
        self.assertFalse(self.hass.state_listeners)
        self.assertFalse(self.hass.report_listeners)
        self.assertFalse(self.hass.delayed)

    async def test_notifications_are_status_only_and_options_are_read_dynamically(self):
        await self.start()
        self.assertEqual(self.manager.snapshot(1)["notification_status"], "unavailable")
        self.hass.services.has_service = lambda *_args: True
        self.entry.options = {"short_cycle_seconds": 240}
        result = self.manager.snapshot(30)
        self.assertEqual(result["notification_status"], "unsupported")
        self.assertEqual(result["short_cycle_seconds"], 240)

    async def test_live_events_during_backfill_survive_without_duplicate_activation(self):
        self.hass.history = {
            MODULATION: [modulation("0", NOW - 100)],
            ONLINE: [State("on", NOW - 100)],
        }
        self.hass.runs = [self.recorder_run(NOW - 200)]
        self.hass.recorder.before_read = lambda: self.hass.emit(MODULATION, "45", at=NOW + 10)
        await self.start()
        await self.hass.flush()
        await self.hass.heartbeat(NOW + 60)
        self.assertEqual(self.main()["summary"]["activations"], 1)
        self.assertEqual(self.main()["summary"]["active_seconds"], 50)

    async def test_incorrectly_closed_recorder_run_does_not_count_crash_downtime(self):
        self.hass.history = {
            MODULATION: [modulation("45", NOW - 600), modulation("45", NOW - 500)],
            ONLINE: [State("on", NOW - 600)],
        }
        self.hass.runs = [self.recorder_run(NOW - 1000, NOW - 100, crashed=True)]
        await self.start()
        self.assertAlmostEqual(self.main()["summary"]["active_seconds"], 100, places=3)

    async def test_retention_keeps_boundary_predecessor_and_discards_older_transitions(self):
        await self.start()
        for day in range(1, 34):
            at = NOW + day * 86400
            await self.report(MODULATION, "0", at)
            await self.report(MODULATION, "45", at + 10)
            await self.report(MODULATION, "0", at + 60)
        await self.hass.heartbeat(NOW + 34 * 86400)
        path = next((Path(self.directory.name) / ".storage").iterdir())
        samples = json.loads(path.read_text())["data"]["boilers"]["main"]["samples"]
        before_boundary = [sample for sample in samples if sample["at"] < NOW + 3 * 86400]
        self.assertEqual(len(before_boundary), 1)
        self.assertEqual(self.manager.snapshot(30)["boilers"][0]["summary"]["activations"], 30)

    async def test_executor_snapshot_is_immutable_while_live_collection_advances(self):
        await self.start()
        await self.hass.heartbeat(NOW + 60)
        self.assertTrue(hasattr(self.manager, "async_snapshot"),
                        "WebSocket calculations must run outside the HA event loop")
        def mutate_after_capture():
            self.hass.emit(MODULATION, "45", at=NOW + 100)
            self.manager._flush_batch()
        self.hass.before_executor = mutate_after_capture
        snapshot = await self.manager.async_snapshot(1)
        self.assertEqual(snapshot["generated_at"], datetime.fromtimestamp(NOW + 60, timezone.utc).isoformat())
        self.assertIs(snapshot["boilers"][0]["current"]["active"], False)
        self.assertIs(self.main()["current"]["active"], True)

    async def test_unload_waits_for_inflight_disk_write_before_final_checkpoint(self):
        await self.start()
        gate = self.hass.write_gate = asyncio.Event()
        self.hass.now = NOW + 60
        self.manager._heartbeat(datetime.fromtimestamp(self.hass.now, timezone.utc))
        await asyncio.wait_for(self.hass.write_started.wait(), timeout=1)
        self.hass.now = NOW + 90
        stop = asyncio.create_task(self.service.async_unload_statistics(self.hass))
        try:
            await asyncio.wait_for(asyncio.shield(stop), timeout=0.02)
        except TimeoutError:
            pass
        gate.set()
        await stop
        await asyncio.gather(*self.hass.detached_writes)
        path = next((Path(self.directory.name) / ".storage").iterdir())
        saved = json.loads(path.read_text())["data"]
        self.assertGreaterEqual(saved["checkpoint"], NOW + 90)
        self.assertIsNone(saved["boilers"]["main"]["samples"][-1]["active"])

    async def test_source_changes_during_save_keep_archive_and_replacement_consistent(self):
        await self.start()
        await self.report(MODULATION, "45", NOW + 10)
        await self.report(MODULATION, "0", NOW + 50)
        gate = self.hass.write_gate = asyncio.Event()
        self.hass.now = NOW + 60
        self.manager._heartbeat(datetime.fromtimestamp(self.hass.now, timezone.utc))
        await asyncio.wait_for(self.hass.write_started.wait(), timeout=1)
        for entity_id in (MODULATION, RELAY):
            self.hass.registry.entities[entity_id].id = "replacement-" + entity_id
        self.manager._registry_changed(SimpleNamespace(data={}))
        gate.set()
        await self.hass.drain()
        path = next((Path(self.directory.name) / ".storage").iterdir())
        saved = json.loads(path.read_text())["data"]
        self.assertGreaterEqual(saved["checkpoint"], NOW + 60)
        for role in ("main", "reserve"):
            self.assertEqual(len(saved["boilers"][role]["previous_sources"]), 1)
        self.assertIsNone(self.manager.storage_error)
        await self.hass.flush()
        await self.hass.heartbeat(NOW + 119)
        boiler = self.main()
        self.assertLessEqual(boiler["summary"]["known_seconds"], 60)
        self.assertEqual(boiler["previous_sources"][0]["summary"]["active_seconds"], 40)


class OptionsTests(unittest.IsolatedAsyncioTestCase):
    async def test_short_cycle_options_validate_boundaries_and_keep_existing_options(self):
        module("homeassistant")
        module("homeassistant.helpers")
        class Flow:
            def __init_subclass__(cls, **kwargs):
                pass
            def async_create_entry(self, **kwargs):
                return {"type": "create_entry", **kwargs}
            def async_show_form(self, **kwargs):
                return {"type": "form", **kwargs}
        module("homeassistant.config_entries", ConfigFlow=Flow, OptionsFlow=Flow)
        module("homeassistant.core", callback=lambda function: function)
        module("homeassistant.helpers.selector",
            NumberSelector=lambda config: config,
            NumberSelectorConfig=lambda **kwargs: kwargs,
            NumberSelectorMode=SimpleNamespace(BOX="box"))
        module("voluptuous", Schema=lambda fields: fields, Required=lambda key, **kwargs: key)
        sys.modules.pop("zont_local.config_flow", None)
        sys.path.insert(0, str(ROOT / "custom_components"))
        config = importlib.import_module("zont_local.config_flow")
        self.assertTrue(hasattr(config.ZontLocalConfigFlow, "async_get_options_flow"),
                        "Short-cycle options flow is missing")
        flow = config.ZontLocalConfigFlow.async_get_options_flow(Entry())
        flow.config_entry = SimpleNamespace(options={"kept_option": True})
        for invalid in (29, 1801, float("nan"), True, 90.5):
            result = await flow.async_step_init({"short_cycle_seconds": invalid})
            self.assertEqual(result["type"], "form")
            self.assertTrue(result["errors"])
        for valid in (30, 180, 1800):
            result = await flow.async_step_init({"short_cycle_seconds": valid})
            self.assertEqual(result["type"], "create_entry")
            self.assertEqual(result["data"], {"kept_option": True, "short_cycle_seconds": valid})


if __name__ == "__main__":
    unittest.main()
