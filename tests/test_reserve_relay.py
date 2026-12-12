"""Verify that the reserve boiler reads only fresh state for relay 8."""

import asyncio
import sys
from pathlib import Path
from types import ModuleType, SimpleNamespace as Record
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).parents[1] / "custom_components"))


async def check():
    source = Record(platform="zont_ha", device_id="controller", config_entry_id="entry")
    controller = Record(identifiers={("zont_ha", 123)})
    helpers = ModuleType("homeassistant.helpers")
    helpers.device_registry = Record(async_get=lambda _: Record(async_get=lambda _: controller))
    helpers.entity_registry = Record(async_get=lambda _: Record(async_get=lambda _: source))
    binary_sensor = ModuleType("homeassistant.components.binary_sensor")
    binary_sensor.BinarySensorEntity = object
    with patch.dict(sys.modules, {
        "homeassistant.helpers": helpers,
        "homeassistant.components.binary_sensor": binary_sensor,
    }):
        from zont_local import binary_sensor as platform

    relay = Record(name="Реле Резервный котел", on=True, failed=False)
    other_relay = Record(name="Реле 7", on=True, failed=False)
    controller_data = Record(id="123", online=True, actuators=Record(relays=[other_relay, relay]))
    zont = Record(data=Record(devices=[controller_data]))
    upstream = Record(zont=zont, last_update_success=True)
    hass = Record(data={"zont_ha": {"entries": {"entry": upstream}}})
    sensor = platform.ReserveRelay(hass, "local")

    with patch.object(platform, "monotonic", return_value=100) as clock:
        await sensor.async_update()
        assert sensor._attr_available and sensor._attr_is_on is True
        relay.on = False
        await sensor.async_update()
        assert sensor._attr_available and sensor._attr_is_on is False
        clock.return_value = 221
        await sensor.async_update()
        assert not sensor._attr_available
        zont.data = Record(devices=[controller_data])
        await sensor.async_update()
        assert sensor._attr_available and sensor._attr_is_on is False
        relay.failed = True
        await sensor.async_update()
        assert not sensor._attr_available
        relay.failed = False
        controller_data.actuators.relays.append(Record(name="Реле 8", on=True, failed=False))
        await sensor.async_update()
        assert not sensor._attr_available
        controller_data.actuators.relays = [other_relay]
        await sensor.async_update()
        assert not sensor._attr_available
        relay.name = "Реле №8"
        controller_data.actuators.relays = [relay]
        await sensor.async_update()
        assert sensor._attr_available and sensor._attr_is_on is False
        controller_data.online = False
        await sensor.async_update()
        assert not sensor._attr_available


if __name__ == "__main__":
    asyncio.run(check())
    print("ZONT relay 8 telemetry checks passed")
