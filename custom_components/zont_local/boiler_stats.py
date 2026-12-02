"""Pure statistics for observed boiler activity, with explicit unknown intervals.

No Home Assistant imports or persistent state belong here. Callers must insert
``active=None`` observations at connectivity, restart and source-change gaps.
A sample holds until the next sample or the requested end; elapsed time alone
cannot tell an unchanged state from a telemetry outage.
"""

from __future__ import annotations

from math import ceil, isfinite


_DAY_SECONDS = 86400
_RECENT_SECONDS = 3600


def _number(value: object) -> float | None:
    """Accept finite telemetry numbers, preserving zero and excluding booleans."""
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        return None
    try:
        number = float(value)
    except OverflowError:
        return None
    return number if isfinite(number) else None


def _observations(samples: list[dict]) -> list[dict]:
    """Copy, normalize and order observations; the last duplicate wins."""
    by_time: dict[float, dict] = {}
    for sample in samples:
        at = _number(sample.get("at"))
        if at is None:
            continue
        active = sample.get("active")
        modulation = _number(sample.get("modulation"))
        if modulation is not None and not 0 <= modulation <= 100:
            modulation = None
        mode = sample.get("mode")
        by_time[at] = {
            "at": at,
            "active": active if isinstance(active, bool) else None,
            "modulation": modulation,
            "mode": mode if mode in ("heating", "dhw") else None,
        }
    return [by_time[at] for at in sorted(by_time)]


def summarize(
    samples: list[dict],
    start: float,
    end: float,
    short_cycle_seconds: float = 180,
) -> dict:
    """Summarize observations within the half-open interval ``[start, end)``.

    Inputs may be unordered. Equal timestamps use the last input observation;
    gap markers therefore need their own timestamp. Only observed false-to-true
    transitions count as activations. A complete cycle needs both transitions
    within the window, without an intervening unknown state. A short cycle is
    strictly shorter than ``short_cycle_seconds``.

    Durations and counts are numeric even for empty history; ``activations``
    and averages are ``None`` when they cannot be observed. Consumers must use
    ``known_seconds`` or ``coverage_percent`` to distinguish no data from zero.
    ``first_observed_at`` and ``last_observed_at`` bound known-state coverage,
    clipped to this window; they are not the last heartbeat's timestamp.

    ``short_cycle_streak`` is the longest uninterrupted series of complete short
    cycles wholly within the trailing hour. Gaps and long cycles separate series.
    ``recent_coverage_percent`` measures known time in that same trailing window,
    so a long selected period cannot conceal a recent gap in observations.
    Chart buckets are hourly for a day and daily for 7/30 days; other positive
    window lengths are divided evenly into the corresponding number of buckets.
    """
    start = _number(start)
    end = _number(end)
    threshold = _number(short_cycle_seconds)
    if start is None or end is None or not isfinite(end - start) or end <= start:
        raise ValueError("statistics window must have finite bounds and positive duration")
    if threshold is None or threshold <= 0:
        raise ValueError("short-cycle threshold must be a positive finite number")

    duration = end - start
    bucket_count = 24 if duration <= _DAY_SECONDS else ceil(duration / _DAY_SECONDS)
    bucket_width = duration / bucket_count
    buckets = [
        {
            "start": start + index * bucket_width,
            "end": end if index == bucket_count - 1 else start + (index + 1) * bucket_width,
            "activations": 0,
            "known_seconds": 0.0,
        }
        for index in range(bucket_count)
    ]

    def bucket_index(at: float) -> int:
        return min(bucket_count - 1, max(0, int((at - start) / bucket_width)))

    mode_breakdown = {
        "heating": {"active_seconds": 0.0},
        "dhw": {"active_seconds": 0.0},
        "unknown": {"active_seconds": 0.0},
    }
    known_seconds = active_seconds = 0.0
    modulation_known_seconds = modulation_integral = 0.0
    activations = completed_cycles = short_cycles = 0
    complete_cycle_seconds = 0.0
    previous_active = None
    cycle_start = None
    first_observed_at = last_observed_at = None
    recent_start = max(start, end - _RECENT_SECONDS)
    recent_known_seconds = 0.0
    current_streak = max_streak = 0

    ordered = _observations(samples)
    for index, sample in enumerate(ordered):
        at, active = sample["at"], sample["active"]
        if at >= end:
            break

        next_at = ordered[index + 1]["at"] if index + 1 < len(ordered) else end
        left, right = max(start, at), min(end, next_at)
        if right > left and active is not None:
            elapsed = right - left
            known_seconds += elapsed
            recent_known_seconds += max(0.0, right - max(left, recent_start))
            if first_observed_at is None:
                first_observed_at = left
            last_observed_at = right
            for bucket in buckets[bucket_index(left) : bucket_index(right) + 1]:
                bucket["known_seconds"] += max(
                    0.0, min(right, bucket["end"]) - max(left, bucket["start"])
                )
            if active:
                active_seconds += elapsed
                mode_breakdown[sample["mode"] or "unknown"]["active_seconds"] += elapsed
                if sample["modulation"] is not None:
                    modulation_known_seconds += elapsed
                    modulation_integral += elapsed * sample["modulation"]

        if at >= start:
            if active is None:
                cycle_start = None
                current_streak = 0
            elif active is True and previous_active is False:
                activations += 1
                buckets[bucket_index(at)]["activations"] += 1
                cycle_start = at
            elif active is False and previous_active is True:
                if cycle_start is not None:
                    cycle_seconds = at - cycle_start
                    completed_cycles += 1
                    complete_cycle_seconds += cycle_seconds
                    is_short = cycle_seconds < threshold
                    short_cycles += int(is_short)
                    if is_short and cycle_start >= recent_start:
                        current_streak += 1
                        max_streak = max(max_streak, current_streak)
                    else:
                        current_streak = 0
                else:
                    current_streak = 0
                cycle_start = None
        previous_active = active

    for bucket in buckets:
        if not bucket["known_seconds"]:
            bucket["activations"] = None

    return {
        "activations": activations if known_seconds else None,
        "active_seconds": active_seconds,
        "known_seconds": known_seconds,
        "completed_cycles": completed_cycles,
        "short_cycles": short_cycles,
        "mean_cycle_seconds": (
            complete_cycle_seconds / completed_cycles if completed_cycles else None
        ),
        "duty_percent": active_seconds / known_seconds * 100 if known_seconds else None,
        "modulation_percent": (
            modulation_integral / modulation_known_seconds
            if modulation_known_seconds else None
        ),
        "modulation_known_seconds": modulation_known_seconds,
        "coverage_percent": min(100.0, known_seconds / duration * 100),
        "recent_coverage_percent": min(
            100.0, recent_known_seconds / (end - recent_start) * 100
        ),
        "first_observed_at": first_observed_at,
        "last_observed_at": last_observed_at,
        "buckets": buckets,
        "short_cycle_streak": max_streak,
        "cycling_detected": max_streak >= 3,
        "mode_breakdown": mode_breakdown,
    }
