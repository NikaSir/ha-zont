# Boiler Statistics Implementation Plan

> **For agentic workers:** Use Superpowers development and verification workflows. Steps use checkbox tracking.

**Goal:** Replace Equipment with Statistics and retain unique equipment information at the bottom.

**Architecture:** Pure calculation module; persistent HA service and Recorder backfill; read-only Statistics frontend in the existing shell.

**Tech Stack:** Python standard library, Home Assistant Store/history/WebSocket APIs, existing vanilla JavaScript frontend and Node/Python/Playwright tests.

**Spec:** `docs/superpowers/specs/2026-12-02-boiler-statistics-design.md`

## Global Constraints

- Exactly five primary tabs; Statistics replaces Equipment in fourth position.
- NikaS v2.2 shell and pinned documents remain intact.
- Report activity as activity until a flame source is verified.
- Periods are 24 hours, 7 days, 30 days; short-cycle default is 180 seconds.
- Unknown-to-on is not an activation; partial cycles are not complete cycles.
- No heating settings, live actuators, Recorder retention or household automations are changed.
- No public artifacts contain private telemetry samples or household timestamps.

## Review Focus

- Lost connection or HA restart must not fabricate an activation or continuous runtime.
- Empty/truncated history must not produce an all-clear status or complete coverage.
- Source replacement must not mix incompatible histories.
- Period/device switches and refresh failures must not show a stale result under a new selection.
- Equipment details must remain reachable once at the bottom with no horizontal overflow.

### Task 1: Calculation model

**Files:** Create `custom_components/zont_local/boiler_stats.py` and `tests/test_boiler_stats.py`.

**Interface:** `summarize(samples, start, end, short_cycle_seconds=180)` accepts ordered or unordered records with epoch seconds `at`, `active` (bool/null), `modulation` (0..100/null), `mode` (heating/dhw/null). Returns activation count, active/known seconds, completed/short cycle counts and mean seconds, duty percentage, weighted modulation and coverage, chart buckets, and recent short-cycle evidence.

- [x] Write and run failing tests for transitions, reconnect gaps, window-boundary cycles, zero modulation and time weighting.
- [x] Implement pure calculation, canonical observations and bounded journal helpers.
- [x] Verify deterministic output and main/reserve isolation in callers.

### Task 2: Persistent HA statistics service

**Files:** Create `custom_components/zont_local/boiler_statistics.py`; update `__init__.py`, `config_flow.py`, translation files and manifest; add `tests/test_boiler_statistics_service.py`.

**Interface:** register `zont_local/boiler_statistics` WebSocket read endpoint accepting `days: 1|7|30`; result includes `generated_at`, `days`, `short_cycle_seconds`, `boilers` (main/reserve with source capability, summary, live values and diagnostics), and collection status. Integrate `async_setup_statistics(hass, entry)` and `async_unload_statistics(hass)` lifecycle functions.

- [x] Test persistence, restart gaps, Recorder backfill deduplication and source changes before implementation.
- [x] Implement registry-based verified discovery, event/heartbeat journal, Store persistence and endpoint access checks.
- [x] Add adjustable short-cycle threshold to options.
- [x] Verify the optional notification-centre contract. Its current maintenance/update protocol has no boiler-condition resolution type; expose unavailable/unsupported status and keep the warning in the panel. No external notification calls are made.

### Task 3: Statistics view and Equipment consolidation

**Files:** Create `frontend/boiler-statistics.js`; update `daily-overview.js`, `heating-detail-tabs.js`, `zont-app.js`, panel tab registration, bundle builder and manifests; add `tests/test_boiler_statistics.cjs` and browser assertions.

**Interface:** `_htStatistics(items)` uses the endpoint from Task 2 and `_htEquipment(items, {embedded:true})` as the sole Equipment section.

- [x] Test read-only loading/errors, stale request rejection, supported periods, labels and equipment consolidation.
- [x] Implement metric cards and accessible SVG count chart, coverage text and source diagnostics.
- [x] Replace the fourth tab; map legacy equipment hash to statistics; remove obsolete cycle placeholder from History.
- [x] Verify active details and shell stay mounted through updates and all viewports fit.

### Task 4: Package and review

**Files:** Update version/build to `0.12.0-beta001` / `b043`, CHANGELOG, README, workflow and regression expectations; rebuild `zont-ui.js`.

- [x] Run model/service/frontend tests and the existing repository gates.
- [x] Inspect browser screenshots and run the mobile/tablet/desktop layout checks.
- [x] Have an independent agent review the complete change and resolve material findings.
- [ ] Commit, push the feature branch and create a draft PR; verify CI and report the exact delivery status.
