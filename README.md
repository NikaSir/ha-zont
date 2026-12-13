<p align="center">
  <img src="custom_components/zont_local/brand/icon.png" width="112" height="112" alt="ZONT Local & UI icon">
</p>

# ha-zont

ZONT Local & UI for Home Assistant.

UI **0.12.0-beta021 / b063** provides five tabs: Обзор, Климат, Зоны, Статистика, Настройка. The Overview shows first-floor, second-floor, outdoor and DHW temperatures in that order, a 24-hour Recorder chart flanked by boiler states and supply and pressure readings, plus circuit and electric heating states. A collapsible ZONT diagnostics card is the last section of Обзор. Статистика groups the equipment summary and the measurement history. Журнал opens the 24-hour living-room history directly. Настройка stores the display mode in the current browser.

The Overview's **Вид** buttons remember the selected layout in each browser. Press the active device icon again to return to automatic layout. **Авто** is the default and selects desktop when the panel has at least 944 CSS pixels after the Home Assistant sidebar takes its space. **Телефон** uses a compact work area and bottom navigation. **ПК** places the tabs above the work area. In desktop view at or above 944 CSS pixels, the brand, five equal-width tabs and two side controls share a header row aligned to the centered work frame, which is at most 1280 CSS pixels wide. The brand opens the parent dashboard and shows versions in a tooltip. The Overview puts readings at the top, then the full-width 24-hour chart. Below the chart, desktop view places circuits alongside the equipment and electric heating column.

The integration collects main and reserve boiler activity independently, retains observations across restarts and uses available Recorder history for 24-hour, 7-day and 30-day windows. Each boiler on the Overview has a flame icon. For the configured Vaillant, the Overview highlights the icon when fresh eBUS modulation exceeds zero. The electric-boiler icon highlights when the controller reports relay 8 closed. Its read-only sensor resolves relay 8 by the reported relay name and becomes unavailable if the relay is missing, ambiguous, faulty or lacks fresh data. Overview diagnostics list the operating signals and circuit states separately. Updates continue from main without GitHub Releases or tags.

## Boiler statistics

Statistics uses the same operating signals as the Overview:

| Boiler | Signal | Meaning of active time and starts |
| --- | --- | --- |
| Main gas boiler | eBUS modulation above 0% | Burner operation reported by the controller. A start is an observed transition from 0% to positive modulation. |
| Reserve electric boiler | Closed ZONT relay 8 | Command to switch on the electric boiler. A start is an observed closure. Actual electrical load requires separate current or power telemetry. |

Statistics shows observed starts, active time, mean completed cycle, short
cycles and activity as a percentage of observed time. For the gas boiler it
also shows time-weighted modulation. Stale, unavailable and unknown readings,
loss of controller connectivity and HA restarts break continuity. Each live
report is valid for up to 120 seconds. Unchanged values stay fresh when Home
Assistant receives a new report. Backfill uses stored Recorder rows with the
same 120-second limit. Recorder may omit unchanged reports, which leaves gaps
even when the live values had remained stable. The panel shows the duration
and share of the selected period covered by observations.
When a signal recovers in its active state, the interval can contribute active
time from recovery onward. A start requires a known inactive-to-active transition.

Home Assistant administrators can open **История по прежним источникам** for
earlier observations within the selected period. Older archives can contain
either a burner signal or circuit activity. The current signal has its own
totals and coverage, and a cycle requires a continuous observation of one source.

The short-cycle threshold defaults to 180 seconds and is adjustable through
the integration options. Three consecutive complete short cycles in the last
hour produce an in-panel warning about burner cycles or short relay closures,
depending on the selected boiler. Diagnostics shows the entity used for the
calculation and any available information about the current reading.

The optional notification centre is currently not called: the available centre
contract has no boiler-condition resolution type. The panel reports whether the
centre is unavailable or unsupported. This release adds no notification to a
person and changes no boiler, thermostat or heating-control setting.

## Project status

**Phase 1 — HACS-managed ZONT UI**

The repository now ships a Home Assistant custom integration with domain `zont_local`. HACS installs it to:

```text
/config/custom_components/zont_local
```

The integration itself registers `/dashboard-zont`, serves its frontend package and owns the complete panel lifecycle. Updates are delivered through HACS from the latest `main` commit and require a Home Assistant restart when requested.

The current controller remains a temporary data source and is not the protocol baseline for future local control.

**Phase 2 — Local controller integration**

After migration to a new ZONT controller, the same `zont_local` integration will gain local discovery, telemetry, diagnostics and verified local control. Existing `zont` / `zont_ha` domains are intentionally not reused, avoiding conflicts during migration.

## HACS installation

Add this repository to HACS as a **Custom repository** with category **Integration**:

```text
https://github.com/NikaSir/ha-zont
```

Then download **ZONT Local & UI**, restart Home Assistant and add the integration once from **Settings → Devices & services → Add integration**. The first configuration entry only enables the HACS-managed UI host; controller settings will be introduced later when the local protocol is implemented.

## Architecture

```text
ha-zont/
├── custom_components/
│   └── zont_local/
│       ├── __init__.py
│       ├── config_flow.py
│       ├── const.py
│       ├── manifest.json
│       ├── strings.json
│       ├── translations/
│       └── frontend/
│           ├── nikas-specialized-shell.js
│           ├── zont-app.js
│           └── zont-ui.js            # deterministic production bundle
├── dashboard/              # Local panel manifest and protected baseline
├── docs/                   # Architecture, controller and protocol notes
├── hacs.json
└── LICENSE
```

Current runtime path:

`zont_local panel registration → local ZONT bundle/assets → Home Assistant entities`

`ha-zont` has no runtime, installation or publication dependency on another repository.

The intended evolution is:

`HACS-managed UI → new controller → local protocol research → read-only integration → local control → production integration`

## Design principles

- Local-first communication for the future controller integration.
- No collision with existing `zont` or `zont_ha` integrations during migration.
- Read-only telemetry is implemented before write/control operations.
- UI is separated from the transport/API layer.
- Controller-specific limitations are documented explicitly.
- No write operation is enabled until its behavior is verified on real hardware.
- The repository is the canonical owner of ZONT-specific UI and future local integration code.

## Publication

Updates are published through checked pull requests into `main`. The project does not use release branches, Git tags or GitHub Releases; HACS installs the current integration version from this repository.

## Current UI

The hydraulic overview originated in **0.9.7** (`b026`). The panel title returns to `/home/overview`. The panel and Home Assistant menu use the approved name **Отопление**. The v0.8.12 hydraulic composition remains the visual and semantic baseline, now hosted by the host-bound NikaS UI v2.2 shell with non-destructive refresh. On phones, both boilers and the DHW tank remain together in the first three-card equipment row.

The State view now follows the real hydraulic topology: main and reserve
boilers, the DHW tank with cold-water pressure and recirculation, hydraulic
separator, radiator and underfloor-heating circuits, pumps, mixer, summary
metrics and heating modes. Verified H2000 entity IDs are preferred for the
current controller, with semantic discovery retained as a migration fallback.
Only active non-zero controller errors raise the warning badge; communication
and data freshness are reported independently. `online` proves controller
availability but not a local, cloud or reserve data path: a transport name is
shown only when the panel receives an explicit confirmed contract with its
evidence; otherwise the channel is `Нет данных`. Missing, empty, stale and
unavailable sources stay explicit. DHW temperature is displayed only as a
measurement, while `Нагрев` requires an actual circuit-state entity. The upper-left button opens the native Home Assistant
menu via `hass-toggle-menu`; the centered title plaque returns to the NikaS
base panel that opened ZONT.

Only the work area scales. At 100% it uses normal vertical scrolling with no
horizontal movement. Pinch-to-zoom works from 75–200%, enlarged content pans
only where it overflows, and a two-finger double tap restores 100%. Header and
Bottom Tab Bar remain fixed. The shell mounts once and live telemetry patches
cached views without recreating the panel.

Equipment casing artwork is stored locally under
`custom_components/zont_local/frontend/assets/` and served by Home Assistant
from `/zont_local_panel/`. The boiler and DHW casing images are presentation
layers only; water level, hydraulic lines, pumps, states, temperatures and
pressures remain live UI elements backed by Home Assistant entities. Versioned
asset URLs provide deterministic browser cache invalidation.

## License

MIT License. See [LICENSE](LICENSE).
