"""Read-only status of the ZONT output wired to the reserve boiler."""

from datetime import timedelta
import re
from time import monotonic

from homeassistant.components.binary_sensor import BinarySensorEntity
from homeassistant.helpers import device_registry, entity_registry

from .const import MAIN_MODULATION_ENTITY, RESERVE_RELAY_SUFFIX

SCAN_INTERVAL = timedelta(seconds=30)
_MAX_AGE = 120
_RELAY_NAME = re.compile(r"реле(?:\s*(?:№\s*)?8|\s+резервный\s+кот[её]л)", re.IGNORECASE)


async def async_setup_entry(hass, entry, async_add_entities):
    """Expose the relay without adding any control actions."""
    async_add_entities([ReserveRelay(hass, entry.entry_id)], update_before_add=True)


def _relay_state(device):
    if not getattr(device, "online", False):
        return None
    relays = getattr(getattr(device, "actuators", None), "relays", ())
    matches = [
        relay for relay in relays
        if _RELAY_NAME.fullmatch(relay.name.strip())
    ]
    if len(matches) != 1 or matches[0].failed is not False:
        return None
    return matches[0].on


class ReserveRelay(BinarySensorEntity):
    """Read relay 8 from the installed ZONT client's telemetry cache."""

    _attr_name = "ZONT Реле 8"
    _attr_icon = "mdi:electric-switch"
    _attr_available = False

    def __init__(self, hass, entry_id):
        self._ha = hass
        self._attr_unique_id = entry_id + RESERVE_RELAY_SUFFIX
        self._snapshot = None
        self._seen_at = 0.0

    async def async_update(self):
        """Only accept a recent, unambiguous reading for the Vaillant controller."""
        self._attr_available = False
        self._attr_is_on = None
        registry = entity_registry.async_get(self._ha)
        source = registry.async_get(MAIN_MODULATION_ENTITY)
        if not source or source.platform != "zont_ha" or not source.device_id:
            return
        controller = device_registry.async_get(self._ha).async_get(source.device_id)
        if controller is None:
            return
        identifiers = {str(identifier) for domain, identifier in controller.identifiers if domain == "zont_ha"}
        upstream_entries = self._ha.data.get("zont_ha", {}).get("entries", {})
        coordinator = upstream_entries.get(source.config_entry_id)
        if len(identifiers) != 1 or not getattr(coordinator, "last_update_success", False):
            return
        snapshot = getattr(getattr(coordinator, "zont", None), "data", None)
        if snapshot is None:
            return
        now = monotonic()
        # A failed upstream poll may return the old model and still report success.
        if snapshot is not self._snapshot:
            self._snapshot, self._seen_at = snapshot, now
        if now - self._seen_at >= _MAX_AGE:
            return
        devices = [device for device in snapshot.devices if str(device.id) in identifiers]
        if len(devices) != 1:
            return
        state = _relay_state(devices[0])
        if isinstance(state, bool):
            self._attr_is_on = state
            self._attr_available = True
