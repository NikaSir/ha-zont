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
        self.state_listeners, self.heartbeats, self.delayed = [], [], []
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

    def emit(self, entity_id, value, *, at=None):
        if at is not None:
            self.now = at
        old = self.states.get(entity_id)
        new = State(value, self.now, **(old.attributes if old else {}))
        self.states[entity_id] = new
        event = SimpleNamespace(data={"entity_id": entity_id, "old_state": old,
                                      "new_state": new}, time_fired=new.last_updated)
        for ids, action in tuple(self.state_listeners):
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

    def track_state(_hass, ids, action):
        item = (set(ids), action)
        hass.state_listeners.append(item)
        return lambda: hass.state_listeners.remove(item) if item in hass.state_listeners else None

    def track_time(_hass, action, interval, **kwargs):
        hass.heartbeats.append(action)
        return lambda: hass.heartbeats.remove(action) if action in hass.heartbeats else None

    def later(_hass, delay, action):
        hass.delayed.append(action)
        return lambda: hass.delayed.remove(action) if action in hass.delayed else None

    def started(_hass, action):
        action(hass)
        return lambda: None

    module("homeassistant.helpers.event", async_track_state_change_event=track_state,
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
        self.hass.add("binary_sensor.main", "Основной Состояние", "main_boiler", "off", device_class="heat")
        self.hass.add("binary_sensor.reserve", "Резервный Состояние", "reserve_boiler", "off", device_class="heat")
        self.hass.add("binary_sensor.online", "Связь с контроллером", "controller_online", "on", device_class="connectivity")
        self.hass.add("sensor.modulation", "еBUS Основной №2 Модуляция", "main_modulation", "0", unit_of_measurement="%")
        sys.path.insert(0, str(ROOT / "custom_components"))
        sys.modules.pop("zont_local.boiler_statistics", None)
        self.service = importlib.import_module("zont_local.boiler_statistics")
        self.entry = Entry()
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

    async def test_unavailable_online_never_turns_stale_circuit_state_into_runtime(self):
        self.hass.states["binary_sensor.online"].state = "off"
        self.hass.states["binary_sensor.main"].state = "on"
        await self.start()
        await self.hass.heartbeat(NOW + 300)
        boiler = self.main()
        self.assertEqual(boiler["signal_kind"], "activity")
        self.assertIsNone(boiler["current"]["active"])
        self.assertIsNone(boiler["summary"]["activations"])
        self.assertEqual(boiler["summary"]["known_seconds"], 0)

    async def test_same_poll_disconnect_is_batched_before_activation_is_decided(self):
        await self.start()
        self.hass.emit("binary_sensor.main", "on", at=NOW + 10)
        self.hass.emit("binary_sensor.online", "off", at=NOW + 10.4)
        await self.hass.flush()
        self.hass.emit("binary_sensor.online", "on", at=NOW + 50)
        self.hass.emit("binary_sensor.main", "on", at=NOW + 50)
        await self.hass.flush()
        self.hass.emit("binary_sensor.main", "off", at=NOW + 70)
        await self.hass.flush()
        self.hass.emit("binary_sensor.main", "on", at=NOW + 100)
        await self.hass.flush()
        await self.hass.heartbeat(NOW + 120)
        summary = self.main()["summary"]
        self.assertEqual(summary["activations"], 1)
        self.assertEqual(summary["completed_cycles"], 0)
        self.assertAlmostEqual(summary["active_seconds"], 40, places=3)

    async def test_disconnect_and_recovery_within_batch_still_break_cycle(self):
        await self.start()
        self.hass.emit("binary_sensor.main", "on", at=NOW + 10)
        await self.hass.flush()
        self.hass.emit("binary_sensor.online", "off", at=NOW + 20)
        self.hass.emit("binary_sensor.online", "on", at=NOW + 20.5)
        await self.hass.flush()
        self.hass.emit("binary_sensor.main", "off", at=NOW + 60)
        await self.hass.flush()
        self.assertEqual(self.main()["summary"]["completed_cycles"], 0)

    async def test_reconnect_does_not_arm_cached_off_before_fresh_activity_arrives(self):
        await self.start()
        self.hass.emit("binary_sensor.online", "off", at=NOW + 10)
        await self.hass.flush()
        self.hass.emit("binary_sensor.online", "on", at=NOW + 20)
        await self.hass.flush()
        self.assertIsNone(self.main()["current"]["active"])
        self.hass.emit("binary_sensor.main", "on", at=NOW + 25)
        await self.hass.flush()
        await self.hass.heartbeat(NOW + 60)
        self.assertEqual(self.main()["summary"]["activations"], 0)
        self.assertEqual(self.main()["summary"]["active_seconds"], 35)

    async def test_historical_reconnect_waits_for_fresh_activity_observation(self):
        self.hass.history = {
            "binary_sensor.main": [State("off", NOW - 100), State("on", NOW - 25)],
            "binary_sensor.online": [State("on", NOW - 100), State("off", NOW - 90), State("on", NOW - 30)],
        }
        self.hass.runs = [SimpleNamespace(start=datetime.fromtimestamp(NOW - 200, timezone.utc), end=None, closed_incorrect=False)]
        await self.start()
        self.assertEqual(self.main()["summary"]["activations"], 0)
        self.assertAlmostEqual(self.main()["summary"]["active_seconds"], 25, places=3)

    async def test_ambiguous_controller_sources_are_not_silently_selected(self):
        self.hass.add("binary_sensor.other_main", "Основной Состояние", "other_boiler", "on", controller="two", device_class="heat")
        await self.start()
        await self.hass.heartbeat(NOW + 60)
        boiler = self.main()
        self.assertIsNone(boiler["source"]["entity_id"])
        self.assertIsNone(boiler["summary"]["activations"])
        self.assertTrue(boiler["source"]["reason"])

    async def test_online_from_another_controller_cannot_authorize_activity(self):
        self.hass.registry.entities["binary_sensor.online"].device_id = "controller-two"
        self.hass.registry.entities["binary_sensor.online"].config_entry_id = "upstream-two"
        await self.start()
        await self.hass.heartbeat(NOW + 60)
        self.assertIsNone(self.main()["source"]["online_entity_id"])
        self.assertEqual(self.main()["summary"]["known_seconds"], 0)

    async def test_modulation_zero_is_preserved_and_reserve_never_borrows_it(self):
        self.hass.states["binary_sensor.main"].state = "on"
        self.hass.states["binary_sensor.reserve"].state = "on"
        await self.start()
        await self.hass.heartbeat(NOW + 60)
        boilers = self.manager.snapshot(1)["boilers"]
        self.assertEqual(boilers[0]["summary"]["modulation_percent"], 0)
        self.assertIsNone(boilers[1]["summary"]["modulation_percent"])

    async def test_restart_preserves_previous_cycle_but_excludes_offline_gap(self):
        await self.start()
        for at, state in ((NOW + 10, "on"), (NOW + 70, "off")):
            self.hass.emit("binary_sensor.main", state, at=at)
            await self.hass.flush()
        await self.hass.heartbeat(NOW + 80)
        await self.service.async_unload_statistics(self.hass)
        self.hass.now = NOW + 680
        self.hass.states["binary_sensor.main"] = State("on", self.hass.now, device_class="heat")
        await self.start()
        await self.hass.heartbeat(NOW + 740)
        summary = self.main()["summary"]
        self.assertEqual(summary["activations"], 1)
        self.assertEqual(summary["completed_cycles"], 1)
        self.assertAlmostEqual(summary["active_seconds"], 120, places=3)
        self.assertLessEqual(summary["known_seconds"], 141)

    async def test_source_replacement_invalidates_previous_activity_history(self):
        await self.start()
        self.hass.emit("binary_sensor.main", "on", at=NOW + 10)
        await self.hass.flush()
        await self.hass.heartbeat(NOW + 60)
        old = self.hass.registry.entities["binary_sensor.main"]
        old.unique_id, old.id = "replacement_boiler", "replacement-registry-id"
        await self.hass.heartbeat(NOW + 100)
        await self.hass.heartbeat(NOW + 160)
        summary = self.main()["summary"]
        self.assertEqual(summary["activations"], 0)
        self.assertLessEqual(summary["active_seconds"], 60)
        self.assertTrue(any("источ" in warning.lower() for warning in self.main()["warnings"]))

    async def test_missing_modulation_state_does_not_replace_activity_source(self):
        await self.start()
        self.hass.emit("binary_sensor.main", "on", at=NOW + 10)
        await self.hass.flush()
        del self.hass.states["sensor.modulation"]
        await self.hass.heartbeat(NOW + 60)
        await self.hass.heartbeat(NOW + 120)
        self.assertEqual(self.main()["summary"]["activations"], 1)
        self.assertEqual(self.main()["source"]["modulation_entity_id"], "sensor.modulation")
        self.assertIsNone(self.main()["current"]["modulation"])

    async def test_same_timestamp_gap_is_inside_saved_checkpoint_before_restart(self):
        await self.start()
        self.hass.emit("binary_sensor.online", "off", at=NOW + 10)
        self.hass.emit("binary_sensor.online", "on", at=NOW + 10)
        self.hass.emit("binary_sensor.main", "on", at=NOW + 10)
        await self.hass.flush()
        path = next((Path(self.directory.name) / ".storage").iterdir())
        saved = path.read_text()
        envelope = json.loads(saved)["data"]
        self.assertGreaterEqual(envelope["checkpoint"], envelope["boilers"]["main"]["samples"][-1]["at"])
        await self.service.async_unload_statistics(self.hass)
        path.write_text(saved)  # Simulate the last committed checkpoint before a crash.
        self.hass.now = NOW + 1000
        self.hass.states["binary_sensor.main"] = State("on", self.hass.now, device_class="heat")
        await self.start()
        await self.hass.heartbeat(NOW + 1060)
        self.assertLess(self.main()["summary"]["active_seconds"], 61)

    async def test_first_backfill_does_not_extend_seed_to_full_requested_window(self):
        start = NOW - 31 * 86400
        self.hass.history = {
            "binary_sensor.main": [State("off", start), State("off", NOW - 300), State("on", NOW - 240), State("off", NOW - 120)],
            "binary_sensor.online": [State("on", start)],
            "sensor.modulation": [State("50", NOW - 240)],
        }
        self.hass.runs = [SimpleNamespace(start=datetime.fromtimestamp(start - 100, timezone.utc), end=None, closed_incorrect=False)]
        await self.start()
        summary = self.main()["summary"]
        self.assertEqual(summary["activations"], 1)
        self.assertEqual(summary["completed_cycles"], 1)
        self.assertLessEqual(summary["known_seconds"], 301)
        self.assertEqual(summary["active_seconds"], 120)

    async def test_recorder_restart_boundary_breaks_an_apparent_off_to_on_edge(self):
        self.hass.history = {
            "binary_sensor.main": [State("off", NOW - 600), State("on", NOW - 100)],
            "binary_sensor.online": [State("on", NOW - 600), State("on", NOW - 100)],
        }
        self.hass.runs = [
            SimpleNamespace(start=datetime.fromtimestamp(NOW - 1000, timezone.utc), end=datetime.fromtimestamp(NOW - 500, timezone.utc), closed_incorrect=False),
            SimpleNamespace(start=datetime.fromtimestamp(NOW - 110, timezone.utc), end=None, closed_incorrect=False),
        ]
        self.hass.states["binary_sensor.main"].state = "on"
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
        self.hass.history = {
            "binary_sensor.main": [State("off", NOW - 300), State("on", NOW - 240), State("off", NOW - 120)],
            "binary_sensor.online": [State("on", NOW - 300)],
        }
        self.hass.runs = [SimpleNamespace(start=datetime.fromtimestamp(NOW - 600, timezone.utc), end=None, closed_incorrect=False)]
        await self.start()
        self.assertEqual(self.hass.recorder.read_count, 2,
                         "Reload must retry the previously failed history bootstrap")
        summary = self.main()["summary"]
        self.assertEqual(summary["activations"], 1)
        self.assertEqual(summary["completed_cycles"], 1)
        self.assertEqual(summary["active_seconds"], 120)
        self.assertEqual(self.manager.snapshot(1)["collection_status"], "collecting")
        for offset in (300, 360):
            await self.hass.heartbeat(NOW + offset)
        self.assertEqual(self.hass.recorder.read_count, 2)

    async def test_websocket_rejects_access_without_permission_to_modulation(self):
        await self.start()
        results, errors = [], []
        connection = SimpleNamespace(user=SimpleNamespace(is_admin=False,
            permissions=SimpleNamespace(check_entity=lambda entity, policy: entity != "sensor.modulation")),
            send_result=lambda *args: results.append(args), send_error=lambda *args: errors.append(args))
        await self.service.statistics_command(self.hass, connection, {"id": 1, "days": 1})
        self.assertFalse(results)
        self.assertEqual(errors[0][1], "unauthorized")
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
            "binary_sensor.main": [State("off", NOW - 100)],
            "binary_sensor.online": [State("on", NOW - 100)],
        }
        self.hass.runs = [SimpleNamespace(start=datetime.fromtimestamp(NOW - 200, timezone.utc), end=None, closed_incorrect=False)]
        self.hass.recorder.before_read = lambda: self.hass.emit("binary_sensor.main", "on", at=NOW + 10)
        await self.start()
        await self.hass.flush()
        await self.hass.heartbeat(NOW + 60)
        self.assertEqual(self.main()["summary"]["activations"], 1)
        self.assertEqual(self.main()["summary"]["active_seconds"], 50)

    async def test_incorrectly_closed_recorder_run_does_not_count_crash_downtime(self):
        self.hass.history = {
            "binary_sensor.main": [State("on", NOW - 600), State("on", NOW - 500)],
            "binary_sensor.online": [State("on", NOW - 600)],
        }
        self.hass.runs = [SimpleNamespace(start=datetime.fromtimestamp(NOW - 1000, timezone.utc),
            end=datetime.fromtimestamp(NOW - 100, timezone.utc), closed_incorrect=True)]
        await self.start()
        self.assertEqual(self.main()["summary"]["active_seconds"], 100)

    async def test_retention_keeps_boundary_predecessor_and_discards_older_transitions(self):
        await self.start()
        for day in range(1, 34):
            self.hass.emit("binary_sensor.main", "on", at=NOW + day * 86400)
            await self.hass.flush()
            self.hass.emit("binary_sensor.main", "off", at=NOW + day * 86400 + 60)
            await self.hass.flush()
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
            self.hass.emit("binary_sensor.main", "on", at=NOW + 100)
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

    async def test_source_changes_during_save_allow_empty_journals(self):
        await self.start()
        gate = self.hass.write_gate = asyncio.Event()
        self.hass.now = NOW + 60
        self.manager._heartbeat(datetime.fromtimestamp(self.hass.now, timezone.utc))
        await asyncio.wait_for(self.hass.write_started.wait(), timeout=1)
        for role in ("main", "reserve"):
            entry = self.hass.registry.entities["binary_sensor." + role]
            entry.unique_id = "new_" + role + "_boiler"
            entry.id = "new_" + role + "_registry"
        self.manager._registry_changed(SimpleNamespace(data={}))
        gate.set()
        await self.hass.drain()
        path = next((Path(self.directory.name) / ".storage").iterdir())
        saved = json.loads(path.read_text())["data"]
        self.assertGreaterEqual(saved["checkpoint"], NOW + 60)
        self.assertEqual(saved["boilers"]["main"]["samples"], [])
        self.assertEqual(saved["boilers"]["reserve"]["samples"], [])
        self.assertIsNone(self.manager.storage_error)
        await self.hass.flush()
        await self.hass.heartbeat(NOW + 120)
        self.assertLessEqual(self.main()["summary"]["known_seconds"], 60)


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
