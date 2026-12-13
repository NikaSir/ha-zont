# Changelog

## 0.12.0-beta021

- Use the Home Assistant logo in the desktop header. The Home Assistant NikaS wordmark is black in light mode and white in dark mode.
- Keep the desktop menu and refresh buttons anchored to the right of the panel while the sidebar changes width. The five tabs stretch evenly.
- Frontend cache build b063.

## 0.12.0-beta020

- Align the desktop header controls and five equal-width tabs with the centered 1280 px work frame.
- Use compact navigation in Auto mode below 944 CSS px of panel width so desktop labels and icons fit together.
- Frontend cache build b062.

## 0.12.0-beta019

- Use the Overview operating signals for boiler statistics. Gas activity follows eBUS modulation above zero. Reserve activity follows ZONT relay 8.
- Exclude stale and unavailable observations, and retain statistics from earlier sources separately.
- Frontend cache build b061.

## 0.12.0-beta018

- Recognize the configured name of ZONT output 8, `Реле Резервный котел`, when reading reserve-boiler operation.
- Frontend cache build b060.

## 0.12.0-beta017

- Show gas boiler operation from fresh eBUS modulation and electric boiler operation from the reported state of ZONT relay 8 in the Overview.
- Frontend cache build b059.

## 0.12.0-beta016

- Add Sasha’s room thermostat and its external room sensor to Zones.
- Use a flame icon for both boilers. Highlight it only when a dedicated signal confirms flame.
- Frontend cache build b058.

## 0.12.0-beta015

- Identify the ZONT H2000+ PRO in the Overview header and use house thermometer icons for both floor temperatures.
- Frontend cache build b057.

## 0.12.0-beta014

- Show the Vaillant ecoCOMPACT VSC 266/4-5 150 in the mobile Overview using the [Vaillant catalog photo](https://search.vaillant.ua/downloads/catalog/vaillant-catalog-2026-3158818.pdf#page=44).
- Frontend cache build b056.

## 0.12.0-beta013

- Show ZONT connection and freshness next to the compact title.
- Align the boiler thumbnail with the journal and view buttons on the mobile Overview.
- Frontend cache build b055.

## 0.12.0-beta012

- Use a warm-gray compact title button in the light theme.
- Show first-floor, second-floor, outdoor and DHW temperatures in that order on the Overview.
- Frontend cache build b054.

## 0.12.0-beta011

- Show outdoor and floor temperatures on the Overview and omit the DHW temperature and circuit row.
- Use consistent styling for navigation, display mode and statistics buttons.
- Place the collapsible ZONT diagnostics in a full-width card at the end of the Overview.
- Frontend cache build b053.

## 0.12.0-beta010

- Distinguish confirmed flame, verified flame off, ZONT circuit activity and missing telemetry for each boiler. Keep the compact Overview layout from beta009.
- Identify flame and circuit sources in diagnostics and use the same indicators in the hydraulic diagram.
- Frontend cache build b052.

## 0.12.0-beta009

- Place the circuits and electric heating before the 24-hour chart on the Overview.
- Align boiler and system readouts in matching panels beside the chart.
- Put outlet thresholds behind an information disclosure while keeping outlet names linked to Home Assistant.
- Group the statistics summary and history under Статистика. Add Настройка for the browser-local display mode.
- Frontend cache build b051.

## 0.12.0-beta008

- Put outdoor, floor and hot water temperatures in the desktop Overview top row. Use the full chart column between the boiler states and the supply and pressure readings.
- Open Home Assistant entity details from electric heating outlet names and move the view icons after the journal.
- Show Climate in two columns on wide screens and identify thermostat heads using their internal sensor.
- Frontend cache build b050.

## 0.12.0-beta007

- Group Overview readings above the 24-hour chart and place electric heating beside the circuits, below the equipment.
- Frontend cache build b049.

## 0.12.0-beta006

- Use denser spacing and multi-column layouts across the five wide desktop views.
- Replace the view dropdown with phone and desktop toggles. Both unselected follows the panel width.
- Fit four additional readings in one desktop row and shorten the overview chart.
- Frontend cache build b048.

## 0.12.0-beta005

- Put the Home Assistant NikaS return button and ZONT tabs in a single header on wide desktop panels.
- Use Отопление as the desktop Overview heading and Котельная · ZONT as its subtitle.
- Show the UI and integration versions in the desktop return button tooltip and accessible description.
- Frontend cache build b047.

## 0.12.0-beta004

- Add a browser-local Вид setting with automatic, phone and desktop layouts.
- Place the five ZONT tabs above the work area in desktop view and below it in phone view.
- Shorten the desktop Overview chart so the equipment summary appears sooner.
- Frontend cache build b046.

## 0.12.0-beta003

- Adapt the ZONT Overview to desktop and phone layouts with live temperature cards, circuit states and an equipment summary.
- Plot 24 hours of living-room temperature from Recorder and preserve gaps where the source was unavailable.
- Open the existing History tab from the Журнал button. Keep connection diagnostics, floor readings and electric heating in the Overview.
- Frontend cache build b045.

## 0.12.0-beta002

- Fix boiler statistics collection when optional modulation or connectivity entities are missing.
- Match Home Assistant state lookup behavior in regression tests.
- Frontend cache build b044.

## 0.12.0-beta001

- Replace Equipment with Statistics in the fourth navigation position; retain equipment measurements and diagnostics at the bottom of the same view. Legacy equipment links open Statistics.
- Add separate main/reserve statistics for 24 hours, 7 days and 30 days: observed activations, active time, completed-cycle mean, short cycles, activity fraction and time-weighted modulation.
- Collect and persist observations in the integration while the panel is closed, bootstrap from available Recorder history and expose data coverage and gaps.
- Exclude reconnections and HA restarts from activation counts. Circuit activity is never labelled as verified flame or ignition; missing burner/mode sources remain explicit.
- Add an adjustable 180-second short-cycle threshold and an in-panel frequent-activation warning. External notification delivery remains unavailable until the centre supports boiler condition resolution.
- Frontend cache build b043.

## 0.11.0-beta014

- Use six Sonoff TRV Gen2 valve entities and three garage thermostats in Zones. Restore the bathroom and switch the hall and both living-room radiators to Gen2.
- Display room temperature separately from the valve's temperature sensor mode. Flag missing sensor mode or use of the valve's internal sensor.
- Frontend cache build b042.

## 0.11.0-beta013

- Show animated pump indicators on the Overview using the ZONT circuit states. A confirmed outage marks the pump states unavailable.
- Show measured power in watts for electric heating outlets using the power sensor on each switch's Home Assistant device.
- Use the NikaS freshness icons for current, stale and unknown readings.
- Frontend cache build b041.

## 0.11.0-beta012

- Use a white refresh button with a black arrow in the light Home Assistant theme.
- Frontend cache build b040.

## 0.11.0-beta011

- Apply the restrained NikaS Header style and show the complete UI and installed integration versions on one line.
- Use a white refresh arrow with a dark neutral button surface for contrast in both themes.
- Frontend cache build b039.

## 0.11.0-beta010

- The Header refresh requests a ZONT coordinator poll through one telemetry sensor per config entry.
- The existing button shows progress and success or error without interrupting the work view.
- Frontend cache build b038.

## 0.11.0-beta009

- Use theme-aware orange for active equipment and outlets on the Overview.
- Apply the same orange, blue and gray palette to equipment and electric heating outlets.
- Frontend cache build b037.

## 0.11.0-beta008

- Overview shows on, off and unavailable ZONT nodes in «Отопление и циркуляция», with yellow, blue and gray indicators respectively.
- Controller connectivity and HA receipt freshness use independent cloud and check-circle indicators.
- Frontend cache build b036.

## 0.11.0-beta007

- Opens the native Home Assistant thermostat dialog from the zone card title.
- Removes standalone temperature sensor cards from Zones.
- Frontend cache build b035.

## 0.11.0-beta006

- Removes excess space under the collapsed ZONT diagnostics on Overview.
- Highlights the Zones summary by status and groups idle zones with complete telemetry under «Не нагреваются».
- Shows open and closed room-window contacts on thermostat cards using the Home Assistant area registry.
- Frontend cache build b034.

## 0.11.0-beta005

- Shows separate ZONT temperatures for both floors on Overview and in Recorder history.
- Adds «Климат» for temperature and humidity from tagged Home Assistant room devices.
- Adds independent connectivity and HA receipt freshness indicators. Places diagnostics under the controller, equipment and thermostat cards.
- Frontend cache build b033.

## 0.11.0-beta004

- Restores the main boiler eBUS supply temperature and the reserve boiler circuit temperature.
- Shows each boiler circuit’s activity from ZONT and keeps the dedicated burner signal separate when available.
- Shows controller online status independently from the transport type and lists boiler telemetry sources under Service.
- Shows DHW readiness only when ZONT supplies a readiness source. Frontend cache build b032.

## 0.11.0-beta003

- Adds the Bedroom radiator valve, uses external room temperatures for Bedroom and Dressing Room, and indicates when the valve reports its external source offline.
- Shows the Tambour room temperature from its independent Zigbee sensor.
- Shows the verified automation thresholds next to each heating outlet: on below 8 °C and off above 10 °C.
- Synchronizes the integration version and frontend cache build to b031.

## 0.11.0-beta002

- Overview adds read-only heating outlet states: Tambour WF4, Veranda WF2 and WF3, verified against the existing heating automations.
- Outlets remain visible while off; missing and unavailable data are explicit. No switching or more-info commands.
- UI/integration version and cache build synchronized to b030.

## 0.11.0-beta001

- Implements the approved Zones, Equipment, History and Service card layouts while retaining the Overview and shared shell.
- Adds short thermostat labels, separate heating/incomplete/unavailable groups, expandable details and explicit unknown readings.
- Adds isolated main/reserve boiler sources, supply/return cards and measured circuit/DHW statuses without commands.
- Adds temperature selection and 24-hour/7-day Recorder history, explicit missing-data gaps, measured circuit-activity bands and stale-request protection.
- Separates HA receipt timestamps from controller transport confirmation in Service. Burner cycle counts remain unavailable without a confirmed source.
- Adds unit and browser coverage across all tabs. UI/integration use the full beta version; cache build b029. The local version guard accepts the user-requested X.Y.Z-betaNNN form.

## 0.10.1

- Restores the approved Overview composition: compact status, exactly four metric cards in a 2×2 grid, and a concise active-equipment list.
- Uses explicit quantity matching instead of registry order; physical outdoor sensor takes precedence over internet weather, ambiguous sources remain unknown.
- Replaces raw technical names with user-facing labels; labels indoor temperature as the living-room measurement rather than a house average.
- Adds real-browser layout coverage for 320/390/430/768px and regression tests for source selection. Frontend build b028.

## 0.10.0

- Adds the daily read-only views: overview, zones, equipment, history and service.
- Includes eight user-approved room thermostats, separating measured heating from mode and showing unavailable sources explicitly.
- Moves the technical schematic under Service; removes equipment service calls and native command dialogs.
- Adds Recorder temperature charts for the last 24 hours with explicit unavailable-state breaks and error/empty states.
- Retains the autonomous NikaS shell and gesture engine. Burner cycles remain unavailable without a confirmed source.
- Raises the frontend cache build to b027. Browser/mobile acceptance remains outstanding: Chromium download failed in the build environment.

## 0.9.6

- Treats absent, empty, `unknown`, unavailable and malformed numeric telemetry as missing instead of coercing it to zero.
- Derives the DHW operating label only from an explicit circuit state; temperature remains a separate measurement and no longer implies heating or readiness.
- Distinguishes DHW readiness (`Готово`), permission (`Разрешено`) and measured heating (`Нагрев`), with stable source priority and full-runtime discovery tests in CI. Numeric status signals are not used as temperature measurements.
- Requires an evidence-bearing source transport contract before showing `Локально`, `Облако` or `Резерв`; the current upstream `zont`/`zont_ha` entity source therefore reports `Нет данных` for the channel while retaining its independent online and freshness handling.
- Extends semantic regression coverage and raises frontend cache busting to `b025`.

## 0.9.5

- Migrates the panel to NikaS Specialized Panel UI Standard v2.2 and Navigation Contract v1.2 using the exact vendored shell kit v2.1.
- Replaces browser-window fixed positioning with a host-bound three-row shell, canonical Header, one guarded work viewport and the 64 px Bottom Tab Bar.
- Keeps `Котёл 1`, `Котёл 2` and the DHW tank in one top equipment row on phones as well as wider screens.
- Brings the local/freshness indicator to the stable S8 OMNI two-line geometry and fail-closed state colors.
- Adds deterministic build-time concatenation, pins the shell hash and raises frontend cache busting to `b024`.
- Preserves the approved hydraulic topology, registry discovery, non-destructive refresh and guarded ZONT mode commands.

## 0.9.4

- Prefixes the Home Assistant and HACS integration name with `NikaS`.
- Republishes the approved local ZONT brand icon through a versioned HACS update.
- Keeps the approved panel title `Отопление`.
- Synchronizes the production bundle with the NikaS UI version contract.

## 0.9.3

- Renamed the user-facing panel and Home Assistant menu entry to the approved application name `Отопление`; the integration identity remains `ZONT Local & UI`.
- Locked the panel host and application grid to the client viewport so the Header and Bottom Tab Bar cannot be dragged with Home Assistant's outer page.
- Disabled native scroll anchoring inside the work viewport to prevent telemetry patches from nudging the active page.
- Made Refresh non-destructive: the last accepted telemetry remains visible while the registry is reloaded or a refresh fails, and repeated refresh requests no longer start parallel loads.
- Raised the frontend cache key to `b023` and extended regression checks for title, viewport locking and non-blanking refresh behavior.

## 0.9.2

- Requires a complete source-route/timestamp pair and rejects missing, invalid, stale and future hand-offs before the centered Header plaque captures its return route.
- Adopts NikaS Specialized Panel UI Standard v1.9, Navigation Contract v1.1, explicit unavailable-state behavior and autonomous production-entrypoint guards.
- Raises the integration/UI version to `0.9.2` and the frontend cache key to `b022` while preserving the approved ZONT application shell.

## 0.9.1

- Rebuilt ZONT as one integration-owned panel conforming to NikaS rules 1.17 while retaining the approved boilers, DHW, light hydraulic separator, heating circuits and local equipment art.
- Added one height-locked shell with fixed Header and Bottom Tab Bar, a source-aware version-only title plaque and the native Home Assistant menu action.
- Added one focal 75–200% work viewport with native 100% vertical scrolling, axis-aware enlarged panning, persisted state, 97–103% snap and two-finger double-tap reset.
- Replaced routine full-panel redraws with a one-time shell mount, lazy view caching and in-place DOM morphing for telemetry updates.
- Re-composed the phone layout to keep operational text within the 12–25 px envelope instead of shrinking live labels into unreadable one-screen typography.
- Standardized the requested connection plaque as `Локально / Нет связи / Нет данных` plus independent freshness text.
- Added source-aware return routing, hold-to-more-info on entity-backed surfaces, a packaged compliance record and automated rules 1.17 guards.
- Increased the integration/UI version to `0.9.1` and the frontend cache key to `b021`.

## 0.9.0

- Implemented the NikaS v1.5 panel shell: native vertical scrolling and fixed origin at 100%, axis-aware pan only above 100%, focal 75–200% pinch, resize clamping, snap and two-finger reset.
- Matched the UPS Header plaques and fixed Bottom Tab Bar geometry, typography, colors and iPhone safe areas.
- Preserved the approved ZONT hydraulic/domain layout and packaged brand icon; surfaced the approved icon in README.

## 0.8.18

- Moved `/dashboard-zont` registration into `zont_local`; ZONT no longer depends on another integration to create its Home Assistant panel.
- Replaced global JavaScript injection with one integration-owned `panel_custom` registration and a dedicated `zont-local-panel` custom element.
- Kept the approved UI 0.8.17 bundle and v0.8.12 system layout unchanged while eliminating the startup-order race that could expose the old actuator page or a blank panel.
- Returned publication to direct `main` updates. This repository uses no release branches, Git tags or GitHub Releases.
- Increased the frontend cache-busting build to `b019`.

## 0.8.17

- Restored the exact approved UI 0.8.12 system overview: boilers, DHW, white hydraulic separator, heating circuits and live metrics.
- Rebuilt the panel as one autonomous JavaScript bundle by embedding the generic renderer before the approved ZONT application layer.
- Removed all runtime module imports so Home Assistant cannot register only the sidebar item while leaving the panel blank.
- Rolled back the unsuccessful 0.8.15–0.8.16 zoom/loading changes; stable scaling will be reintroduced separately after the baseline is confirmed.
- Restored the original v0.8.12 equipment artwork and increased cache busting to `b018`.


## 0.8.16

- Restored the approved system-overview edition on the `Состояние` tab instead of the generic actuator page.
- Removed the fragile second URL import of the generated ZONT renderer; the application layer now waits for the panel element already registered by Home Assistant.
- Added deep discovery and immediate refresh of an already-open ZONT panel so the approved UI is applied without waiting for the next telemetry update.
- Preserved the transform-owned canvas, focal pinch, panning and saved `{scale,x,y}` state from UI 0.8.15.
- Increased the frontend cache-busting build to `b017`.

## 0.8.15

- Rebuilt the work area as exactly one transform-owned canvas using `translate3d(x,y,0) scale(s)`.
- Removed the intermediate permanent zoom dock and all native scroll/CSS zoom state from the work viewport.
- Added focal two-finger pinch, one-finger canvas pan, 75–200% bounds, 97–103% snap and a two-finger double-tap reset.
- Persisted the complete `{scale,x,y}` state per ZONT panel client and restored it before the next rendered frame.
- Added pointer-cancel and post-gesture click guards so pan/pinch cannot accidentally open entity details.
- Kept the Home Assistant menu header and full-width bottom navigation outside the transformed canvas.
- Increased the frontend cache-busting build to `b016`.

## 0.8.14

- Added panel-local pinch-to-zoom on phones and tablets, anchored to the midpoint between both touches.
- Added persistent `− / % / +` controls; tapping the percentage restores 100%.
- Kept the panel header and bottom navigation outside the scaled workspace and enabled panning while enlarged.
- Preserved the existing responsive mobile and desktop layouts before applying visual scale.
- Increased the frontend cache-busting build to `b015`.

## 0.8.13

- Removed transparent padding from the packaged boiler and DHW artwork so the equipment is larger without expanding the overview grid.
- Tightened the compact DHW schematic, reduced the circulation-pump marker and kept it physically mounted on the return loop.
- Balanced the two heating-circuit cards with an explicit direct-circuit topology row opposite the live mixer state.
- Increased the frontend cache-busting build to `b014`.

## 0.8.12

- Added transparent local WebP artwork for the boiler casing and DHW tank shell under the integration's packaged `frontend/assets` directory.
- Registered `/zont_local_panel/` as a Home Assistant static route and versioned every asset URL for deterministic cache invalidation.
- Kept water level, hydraulic lines, pumps, temperatures, pressures and state indicators as live entity-driven layers above the artwork.
- Added a panel asset manifest and CI checks that reject missing or unreferenced resources.
- Increased the frontend cache-busting build to `b013`.

## 0.8.11

- Returned the DHW circulation pump to the purple circulation line as a dedicated physical node.
- Replaced the misleading heating-coil glyphs in circuit status rows with industrial pump symbols.
- Isolated the DHW and cold-water callout text from the coloured pipes so values no longer acquire line-like dashes.
- Increased the frontend cache-busting build to `b012` so Home Assistant loads the updated module after restart.

## 0.8.10

- Rebalanced the mobile equipment row so the DHW schematic has enough width while remaining beside both boilers.
- Rebuilt the compact DHW labels as stable callouts and kept the hot, circulation and cold-water lines clear of their text.
- Increased the hydraulic-separator label, temperature and pressure typography with stronger contrast.
- Increased the frontend cache-busting build to `b011` so Home Assistant loads the updated module after restart.

## 0.8.9

- Bound the current H2000 overview to the verified Home Assistant entity IDs, while retaining semantic discovery as a controller-migration fallback.
- Counted only active non-zero controller errors; clear values such as `0`, `0.0`, `off` and `no errors` no longer trigger the warning badge.
- Made controller connectivity and data freshness independent, explicit three-state signals instead of assuming that missing telemetry is online and current.
- Removed invented static controller facts from Diagnostics and replaced them with live online, power and voltage entities.
- Corrected meter ranges for heating pressure, DHW/irrigation pressure, underfloor heating and boiler/radiator temperatures.
- Applied the same five-result mixer model throughout the panel: stationary, opening, closing, signal conflict or unavailable.
- Increased the frontend cache-busting build to `b010` so Home Assistant loads the updated module after restart.

## 0.8.8

- Replaced the incorrect mixer-valve position message with the real three-state movement model: opening, closing or stationary.
- Reported unavailable actuator signals as missing data instead of a normal stationary state.
- Added an explicit conflict warning for the impossible case where opening and closing are active simultaneously.

## 0.8.7

- Increased wide-screen equipment labels and live values by roughly 20–30 percent without changing the approved hydraulic topology.
- Enlarged DHW, hydroseparator, circuit, legend and metric typography for comfortable desktop and wall-panel viewing.
- Kept the compact mobile typography and one-screen phone layout unchanged.

## 0.8.6

- Restyled the hydraulic separator with the same light body treatment as the boiler casings, including a subtle grey outline and shadow.
- Used the remaining vertical room to enlarge the boiler bodies and DHW tank without breaking the three-card equipment row.
- Increased the hydraulic-separator height and readings slightly while retaining the complete mobile system overview.

## 0.8.5

- Increased mobile typography, status marks and equipment graphics while preserving the three-card top row.
- Enlarged the connected DHW schematic and shortened the circulation-pump status to avoid truncation.
- Increased hydroseparator readings, circuit controls and temperatures for comfortable phone viewing.
- Changed the four key metrics from a tiny single row to a readable 2-by-2 grid while retaining the complete system overview within one mobile viewport.

## 0.8.4

- Returned the DHW boiler to the common equipment row with both heating boilers on mobile.
- Rebuilt the state page as a compact one-screen hydraulic overview: equipment, hydroseparator, circuits, legend and four key metrics.
- Preserved the approved connected DHW topology in a scaled mobile schematic.
- Used the circuit state as a truthful fallback when no dedicated pump entity exists, instead of reporting a false data-loss alarm.
- Made mixer status wrap without truncation, fixed the legend to a stable 3-by-2 grid and linked the warning badge to Diagnostics.

## 0.8.3

- Reduced the hydraulic separator to a neutral connective element.
- Added compact hydraulic-separator temperature and system-pressure readings on the right.
- Restored the connected DHW topology: hot-water outlet and faucet, recirculation loop and pump, cold-water inlet and pressure gauge.
- Reflowed the mobile equipment area to two boiler cards plus a full-width DHW card.
- Separated online availability from warnings and clarified active, off and unavailable states.
- Distinguished circuit enable state from the current pump state where both entities are available.
- Compacted the header, bottom navigation, node cards and mobile metric/mode grids.

## 0.8.2

- Rebuilt the State view around the approved live hydraulic topology.
- Added separate main and reserve boiler cards.
- Added the DHW tank with hot-water outlet, recirculation return and cold-water pressure.
- Added the hydraulic separator and explicit supply/return connections.
- Added radiator and underfloor-heating circuit cards with pump and mixer state.
- Preserved safe ZONT mode buttons; pumps and mixer remain monitoring-only.
- Kept missing, unknown and unavailable telemetry explicit.
- Added frontend syntax and release-version checks to CI.
