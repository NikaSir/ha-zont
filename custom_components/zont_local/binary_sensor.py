"""Read-only status of the ZONT output wired to the reserve boiler."""

from datetime import timedelta
import logging
import re
from time import monotonic

from homeassistant.components.binary_sensor import BinarySensorEntity
from homeassistant.helpers import device_registry, entity_registry

from .const import MAIN_MODULATION_ENTITY, RESERVE_RELAY_SUFFIX

_LOGGER = logging.getLogger(__name__)
SCAN_INTERVAL = timedelta(seconds=30)
_MAX_AGE = 120
_RELAY_NAME = re.compile(r"реле\s*(?:№\s*)?8", re.IGNORECASE)


async def async_setup_entry(hass, entry, async_add_entities):
    """Expose the relay without adding any control actions."""
    async_add_entities([ReserveRelay(hass, entry.entry_id)], update_before_add=True)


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
        self._refresh_relay()
        details = self._attr_extra_state_attributes
        if details != getattr(self, "_last_diagnostics", None):
            _LOGGER.warning("ZONT relay 8 verification: %s", details)
            self._last_diagnostics = details

    def _refresh_relay(self):
        """Only accept a recent, unambiguous reading for the Vaillant controller."""
        self._attr_available = False
        self._attr_is_on = None
        self._attr_extra_state_attributes = {"telemetry_status": "controller_entity_missing"}
        attributes = self._attr_extra_state_attributes
        registry = entity_registry.async_get(self._ha)
        source = registry.async_get(MAIN_MODULATION_ENTITY)
        if not source or source.platform != "zont_ha" or not source.device_id:
            return
        controller = device_registry.async_get(self._ha).async_get(source.device_id)
        attributes["telemetry_status"] = "controller_registry_missing"
        if controller is None:
            return
        identifiers = {str(identifier) for domain, identifier in controller.identifiers if domain == "zont_ha"}
        attributes["telemetry_status"] = "controller_identifier_invalid"
        if len(identifiers) != 1:
            return
        upstream_entries = self._ha.data.get("zont_ha", {}).get("entries", {})
        coordinator = upstream_entries.get(source.config_entry_id)
        attributes["telemetry_status"] = "upstream_not_ready"
        if not getattr(coordinator, "last_update_success", False):
            return
        snapshot = getattr(getattr(coordinator, "zont", None), "data", None)
        if snapshot is None:
            return
        now = monotonic()
        # A failed upstream poll may return the old model and still report success.
        if snapshot is not self._snapshot:
            self._snapshot, self._seen_at = snapshot, now
        if now - self._seen_at >= _MAX_AGE:
            attributes["telemetry_status"] = "stale"
            return
        devices = [device for device in snapshot.devices if str(device.id) in identifiers]
        attributes["telemetry_status"] = "controller_missing_in_snapshot"
        if len(devices) != 1:
            return
        device = devices[0]
        attributes["telemetry_status"] = "controller_offline"
        if not device.online:
            return
        relays = getattr(device.actuators, "relays", ())
        matches = [relay for relay in relays if _RELAY_NAME.fullmatch(relay.name.strip())]
        if len(matches) != 1:
            attributes["telemetry_status"] = "relay_missing_or_ambiguous"
            attributes["reported_relay_names"] = [relay.name for relay in relays]
            return
        relay = matches[0]
        attributes["telemetry_status"] = "relay_fault"
        if relay.failed is not False or not isinstance(relay.on, bool):
            return
        self._attr_is_on = relay.on
        self._attr_available = True
        attributes["telemetry_status"] = "current"
