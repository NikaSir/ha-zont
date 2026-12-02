# Boiler statistics and equipment consolidation

## Accepted scope

The user approved boiler statistics for 24 hours, 7 days and 30 days, then
requested that it replace Equipment in the existing five-tab navigation.
Equipment information belongs at the bottom of the new Statistics view, once.
The other destinations and NikaS v2.2 shell remain as currently implemented.

## Data contract

Current ZONT telemetry exposes boiler circuit activity and modulation, without
a separately verified burner/flame signal. Therefore the current installation
must say **Включения** and **Время активности**, not claim measured ignitions or
flame duration. A verified flame source may opt into burner-specific labels.
Main and reserve data never borrow from each other. Missing or ambiguous
sources remain explicitly missing; zero is a valid observation.

For each boiler and window show observed activations, active duration, mean
duration of complete cycles, complete short cycles, active/known-time percentage,
and time-weighted modulation during active intervals with modulation data.
Show the actual data coverage. Unknown/unavailable and recorder/HA restart gaps
break cycles; unknown-to-on never counts as an activation. Partial boundary
cycles contribute clipped runtime but never a fabricated complete cycle.

The short-cycle threshold defaults to 180 seconds and is adjustable in the
integration options. A series of at least three complete short cycles in the
last hour is an indication of frequent switching, not a boiler fault diagnosis.
Heating/DHW splits require explicit operating-mode telemetry; readiness and
heat demand must not be relabelled as measured burner modes.

## Architecture and implementation decisions

Use a small server-side service with a Home Assistant Store journal, Recorder
backfill and a read-only authenticated WebSocket endpoint. A browser-only
calculation would stop collecting with the panel closed and cannot guarantee
retention after Recorder purges. New helpers/automations are unnecessary for
integration-owned statistics. These are implementation decisions, not additional
user configuration requirements.

Store observations and source provenance for a rolling 31-day period. Preserve
an observation checkpoint and insert a gap on restart. Backfill available
Recorder states on first setup; do not extend a sparse or truncated database
into a falsely complete 30-day observation window. Use state events and a
bounded heartbeat to update the journal while the panel is closed. Source
changes must break continuity and must not relabel old history.

Expose missing-data and refresh failures without a healthy status. Retain the
last rendered result while a refresh is pending; reject stale asynchronous
responses. The current short-cycle warning belongs in the Statistics view.
Publish an idempotent condition through nikas_notifications only if the centre
provides a compatible contract; absence of the optional centre does not stop
collection or the panel. Never send test messages to a person.

## Layout

Navigation: Обзор / Климат / Зоны / Статистика / История.
Statistics contains a main/reserve selector, period selector, observation
status, six metric cards, a count chart, source/coverage diagnostics, and then
the retained Equipment section. There is one Equipment section and no second
standalone Equipment destination. Legacy #equipment links open Statistics.
Current measurement details and historical aggregates have distinct labels.

## Acceptance

Verify transition counting, gaps, boundaries, weighted modulation, retention,
restart restoration, isolation between boilers and source changes. Verify
stale requests and explicit missing/error UI. Exercise all five tabs and
Statistics on phone, tablet and desktop in light/dark themes; keep shell,
scrolling and opened details stable. Run repository gates, regenerate the
deterministic bundle and synchronize beta version/build. Prepare a reviewed
pull request; installation and merge are separate from implementation.
