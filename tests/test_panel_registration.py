"""Standalone regression check for ZONT panel ownership."""

from __future__ import annotations

import asyncio
import sys
import types
from pathlib import Path


def main() -> None:
    """Exercise setup and unload without importing Home Assistant."""
    sys.path.insert(0, str(Path(__file__).parents[1] / "custom_components"))

    homeassistant = types.ModuleType("homeassistant")
    components = types.ModuleType("homeassistant.components")
    frontend = types.ModuleType("homeassistant.components.frontend")
    panel_custom = types.ModuleType("homeassistant.components.panel_custom")
    http = types.ModuleType("homeassistant.components.http")
    statistics = types.ModuleType("zont_local.boiler_statistics")
    statistics_lifecycle = []

    async def setup_statistics(_hass, _entry):
        statistics_lifecycle.append("setup")

    async def unload_statistics(_hass):
        statistics_lifecycle.append("unload")

    statistics.async_setup_statistics = setup_statistics
    statistics.async_unload_statistics = unload_statistics

    panels = {"dashboard-zont"}
    removed: list[str] = []
    registered: list[dict] = []

    frontend.async_panel_exists = lambda _hass, path: path in panels

    def remove_panel(_hass, path: str, warn_if_unknown: bool = False) -> None:
        del warn_if_unknown
        removed.append(path)
        panels.discard(path)

    async def register_panel(**kwargs) -> None:
        registered.append(kwargs)
        panels.add(kwargs["frontend_url_path"])

    frontend.async_remove_panel = remove_panel
    panel_custom.async_register_panel = register_panel

    class StaticPathConfig:
        def __init__(self, *args) -> None:
            self.args = args

    http.StaticPathConfig = StaticPathConfig
    components.frontend = frontend
    components.panel_custom = panel_custom
    homeassistant.components = components
    sys.modules.update(
        {
            "homeassistant": homeassistant,
            "homeassistant.components": components,
            "homeassistant.components.frontend": frontend,
            "homeassistant.components.panel_custom": panel_custom,
            "homeassistant.components.http": http,
            "zont_local.boiler_statistics": statistics,
        }
    )

    import zont_local

    class Http:
        async def async_register_static_paths(self, paths) -> None:
            self.paths = paths

    class Hass:
        def __init__(self) -> None:
            self.data: dict = {}
            self.http = Http()
            self.config_entries = self

        async def async_forward_entry_setups(self, _entry, platforms):
            assert platforms == ["binary_sensor"]

        async def async_unload_platforms(self, _entry, platforms):
            assert platforms == ["binary_sensor"]
            return True

    hass = Hass()
    entry = types.SimpleNamespace(entry_id="local-entry")
    asyncio.run(zont_local.async_setup_entry(hass, entry))
    panel = registered[0]
    assert removed == ["dashboard-zont"]
    assert panel["frontend_url_path"] == "dashboard-zont"
    assert panel["webcomponent_name"] == "zont-local-panel"
    assert panel["module_url"].endswith("?v=0.12.0-beta019&build=b061")
    assert panel["sidebar_title"] == "Отопление"
    assert panel["config"]["title"] == "Отопление"
    assert panel["config"]["integration_version"] == "0.12.0-beta019"
    assert panel["config"]["parent"]["path"] == "/home/overview"
    assert panel["config"]["source"]["transport"] == {
        "kind": "unknown",
        "confirmed": False,
        "evidence": "upstream_entities_do_not_expose_transport",
    }
    assert len(panel["config"]["tabs"]) == 5
    assert [tab["id"] for tab in panel["config"]["tabs"]] == [
        "overview", "climate", "zones", "statistics", "settings",
    ]
    room_sources = {
        "01": "01", "02": "02", "03": "03", "04": "04", "08": "08", "11_1": "11", "11_2": "11",
    }
    expected_sources = {
        f"climate.thermostat_zb_sn_{head}": {
            "temperature": f"sensor.sensor_th_zb_{room}_temperature",
            "selector": f"select.thermostat_zb_sn_{head}_temperature_sensor_select",
        }
        for head, room in room_sources.items()
    }
    assert panel["config"]["zone_room_sources"] == expected_sources
    assert panel["config"]["zone_entities"] == [
        *expected_sources,
        "climate.thermostat_zb_15_1",
        "climate.thermostat_zb_15_2",
        "climate.thermostat_zb_15_3",
    ]
    assert set(panel["config"]["zone_labels"]) == set(panel["config"]["zone_entities"])
    assert panel["config"]["zone_labels"]["climate.thermostat_zb_sn_04"] == "Детская Саши"
    assert "zone_sensors" not in panel["config"]
    assert panel["config"]["boiler_operating_sources"]["main"] == (
        "sensor.kontroller_otopleniia_nikas_h2000_pro_nikas_h2000_pro_ebus_osnovnoi_no2_moduliatsiia"
    )
    assert [
        (outlet["entity_id"], outlet["on_below"], outlet["off_above"])
        for outlet in panel["config"]["heating_outlets"]
    ] == [("switch.socket_wf4", 8, 10), ("switch.socket_wf2", 8, 10), ("switch.socket_wf3", 8, 10)]

    assert panel["config"]["boiler_operating_sources"]["reserve"] == "local-entry_relay_8"
    asyncio.run(zont_local.async_unload_entry(hass, entry))
    assert removed == ["dashboard-zont", "dashboard-zont"]
    assert statistics_lifecycle == ["setup", "unload"]
    print("ZONT panel registration lifecycle passed")


if __name__ == "__main__":
    main()
