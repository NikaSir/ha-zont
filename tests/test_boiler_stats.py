"""Pure, offline statistics tests; all timestamps are synthetic."""

from __future__ import annotations

from copy import deepcopy
import importlib.util
from pathlib import Path
import unittest


MODULE = (
    Path(__file__).resolve().parents[1]
    / "custom_components/zont_local/boiler_stats.py"
)
DAY = 86400


def observation(at, active, modulation=None, mode=None):
    """Keep synthetic input fixtures readable without computing expectations."""
    return {"at": at, "active": active, "modulation": modulation, "mode": mode}


class BoilerStatisticsTests(unittest.TestCase):
    def setUp(self):
        self.assertTrue(MODULE.exists(), "boiler statistics engine is not implemented")
        spec = importlib.util.spec_from_file_location("boiler_stats_under_test", MODULE)
        engine = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(engine)
        self.summarize = engine.summarize

    def test_observed_transitions_and_complete_cycles(self):
        result = self.summarize(
            [observation(0, False), observation(10, True), observation(40, False)],
            0,
            100,
        )
        self.assertEqual(result["activations"], 1)
        self.assertEqual(result["active_seconds"], 30)
        self.assertEqual(result["known_seconds"], 100)
        self.assertEqual(result["completed_cycles"], 1)
        self.assertEqual(result["short_cycles"], 1)
        self.assertEqual(result["mean_cycle_seconds"], 30)
        self.assertEqual(result["duty_percent"], 30)
        self.assertEqual(result["coverage_percent"], 100)

    def test_first_observation_on_has_runtime_but_no_observed_start(self):
        result = self.summarize(
            [observation(10, True), observation(30, False)], 0, 100
        )
        self.assertEqual(result["activations"], 0)
        self.assertEqual(result["active_seconds"], 20)
        self.assertEqual(result["known_seconds"], 90)
        self.assertEqual(result["completed_cycles"], 0)
        self.assertIsNone(result["mean_cycle_seconds"])

    def test_gap_breaks_runtime_cycles_and_reconnect_activation(self):
        result = self.summarize(
            [
                observation(0, False),
                observation(10, True),
                observation(20, None),
                observation(50, True),
                observation(70, False),
            ],
            0,
            100,
        )
        self.assertEqual(result["activations"], 1)
        self.assertEqual(result["active_seconds"], 30)
        self.assertEqual(result["known_seconds"], 70)
        self.assertAlmostEqual(result["duty_percent"], 3000 / 70)
        self.assertEqual(result["coverage_percent"], 70)
        self.assertEqual(result["completed_cycles"], 0)
        self.assertEqual(result["short_cycles"], 0)

    def test_unknown_to_on_cannot_use_an_old_off_predecessor(self):
        result = self.summarize(
            [
                observation(0, False),
                observation(10, None),
                observation(30, True),
                observation(60, False),
            ],
            0,
            100,
        )
        self.assertEqual(result["activations"], 0)
        self.assertEqual(result["completed_cycles"], 0)
        self.assertEqual(result["active_seconds"], 30)

    def test_missing_data_has_nullable_metrics_and_zero_coverage(self):
        for samples in ([], [observation(0, None), observation(40, None)]):
            with self.subTest(samples=samples):
                result = self.summarize(samples, 0, 100)
                self.assertIsNone(result["activations"])
                self.assertIsNone(result["duty_percent"])
                self.assertIsNone(result["modulation_percent"])
                self.assertIsNone(result["mean_cycle_seconds"])
                self.assertIsNone(result["first_observed_at"])
                self.assertIsNone(result["last_observed_at"])
                self.assertEqual(result["known_seconds"], 0)
                self.assertEqual(result["coverage_percent"], 0)
                self.assertFalse(result["cycling_detected"])
                self.assertTrue(all(b["activations"] is None for b in result["buckets"]))

    def test_known_off_is_measured_zero(self):
        result = self.summarize([observation(0, False, 0)], 0, 100)
        self.assertEqual(result["activations"], 0)
        self.assertEqual(result["active_seconds"], 0)
        self.assertEqual(result["duty_percent"], 0)
        self.assertEqual(result["coverage_percent"], 100)
        self.assertIsNone(result["modulation_percent"])

    def test_modulation_is_time_weighted_during_known_active_intervals(self):
        result = self.summarize(
            [
                observation(0, False, 100),
                observation(10, True, 0),
                observation(20, True, 100),
                observation(40, True, None),
                observation(60, False, 100),
            ],
            0,
            100,
        )
        self.assertEqual(result["active_seconds"], 50)
        self.assertEqual(result["modulation_known_seconds"], 30)
        self.assertAlmostEqual(result["modulation_percent"], 2000 / 30)
        self.assertEqual(result["activations"], 1)
        self.assertEqual(result["completed_cycles"], 1)
        self.assertEqual(result["mean_cycle_seconds"], 50)

    def test_zero_modulation_is_not_missing(self):
        result = self.summarize(
            [observation(0, True, 0), observation(20, False)], 0, 100
        )
        self.assertEqual(result["modulation_percent"], 0)
        self.assertEqual(result["modulation_known_seconds"], 20)

    def test_invalid_modulation_never_inflates_coverage_or_average(self):
        for modulation in (-1, 101, float("nan"), float("inf"), "50", True):
            with self.subTest(modulation=modulation):
                result = self.summarize(
                    [observation(0, True, modulation), observation(10, True, 25)],
                    0,
                    20,
                )
                self.assertEqual(result["modulation_percent"], 25)
                self.assertEqual(result["modulation_known_seconds"], 10)

    def test_activation_at_start_counts_with_known_predecessor(self):
        result = self.summarize(
            [observation(-10, False), observation(0, True), observation(20, False)],
            0,
            100,
        )
        self.assertEqual(result["activations"], 1)
        self.assertEqual(result["completed_cycles"], 1)
        self.assertEqual(result["mean_cycle_seconds"], 20)

    def test_active_at_left_boundary_only_contributes_clipped_runtime(self):
        result = self.summarize(
            [observation(-20, False), observation(-10, True), observation(10, False)],
            0,
            100,
        )
        self.assertEqual(result["activations"], 0)
        self.assertEqual(result["active_seconds"], 10)
        self.assertEqual(result["completed_cycles"], 0)
        self.assertIsNone(result["mean_cycle_seconds"])
        self.assertEqual(result["first_observed_at"], 0)
        self.assertEqual(result["last_observed_at"], 100)

    def test_unknown_predecessor_before_window_does_not_restore_cycle(self):
        result = self.summarize(
            [
                observation(-30, False),
                observation(-20, None),
                observation(0, True),
                observation(20, False),
            ],
            0,
            100,
        )
        self.assertEqual(result["activations"], 0)
        self.assertEqual(result["completed_cycles"], 0)

    def test_sample_at_end_does_not_count_activation(self):
        result = self.summarize(
            [observation(0, False), observation(100, True)], 0, 100
        )
        self.assertEqual(result["activations"], 0)
        self.assertEqual(result["active_seconds"], 0)

    def test_off_at_end_does_not_complete_a_boundary_cycle(self):
        result = self.summarize(
            [observation(0, False), observation(10, True), observation(100, False)],
            0,
            100,
        )
        self.assertEqual(result["activations"], 1)
        self.assertEqual(result["active_seconds"], 90)
        self.assertEqual(result["completed_cycles"], 0)
        self.assertEqual(result["short_cycles"], 0)

    def test_ongoing_cycle_is_not_completed(self):
        result = self.summarize(
            [observation(0, False), observation(10, True)], 0, 100
        )
        self.assertEqual(result["activations"], 1)
        self.assertEqual(result["active_seconds"], 90)
        self.assertEqual(result["completed_cycles"], 0)

    def test_sparse_history_does_not_cover_before_first_observation(self):
        result = self.summarize(
            [observation(50, True), observation(60, None)], 0, 100
        )
        self.assertEqual(result["known_seconds"], 10)
        self.assertEqual(result["coverage_percent"], 10)
        self.assertEqual(result["first_observed_at"], 50)
        self.assertEqual(result["last_observed_at"], 60)

    def test_recent_coverage_exposes_gap_hidden_by_long_window_coverage(self):
        end = 30 * DAY
        result = self.summarize(
            [
                observation(0, False),
                observation(end - 3600, None),
                observation(end - 30, False),
            ],
            0,
            end,
        )
        self.assertGreater(result["coverage_percent"], 99)
        self.assertAlmostEqual(result.get("recent_coverage_percent", -1), 100 / 120)

    def test_recent_coverage_is_zero_without_data(self):
        result = self.summarize([], 0, 30 * DAY)
        self.assertEqual(result.get("recent_coverage_percent"), 0)

    def test_recent_coverage_is_complete_for_a_fully_observed_hour(self):
        result = self.summarize([observation(0, False)], 0, 30 * DAY)
        self.assertEqual(result.get("recent_coverage_percent"), 100)

    def test_recent_coverage_is_clipped_to_a_window_shorter_than_an_hour(self):
        result = self.summarize([observation(300, False)], 0, 600)
        self.assertEqual(result.get("recent_coverage_percent"), 50)

    def test_only_future_observations_leave_window_without_data(self):
        result = self.summarize(
            [observation(100, False), observation(110, True)], 0, 100
        )
        self.assertIsNone(result["activations"])
        self.assertEqual(result["known_seconds"], 0)

    def test_sorting_and_duplicate_last_observation_are_deterministic(self):
        expected = self.summarize(
            [observation(0, False), observation(10, True, 25), observation(30, False)],
            0,
            100,
        )
        result = self.summarize(
            [
                observation(30, False),
                observation(10, None),
                observation(0, False),
                observation(10, True, 25),
                observation(30, False),
            ],
            0,
            100,
        )
        self.assertEqual(result, expected)
        self.assertEqual(result["activations"], 1)
        self.assertEqual(result["active_seconds"], 20)

    def test_input_observations_are_not_mutated(self):
        samples = [observation(20, True), observation(0, False), observation(10, True)]
        original = deepcopy(samples)
        self.summarize(samples, 0, 100)
        self.assertEqual(samples, original)

    def test_mode_breakdown_uses_only_explicit_mode_labels(self):
        result = self.summarize(
            [
                observation(0, True, mode="heating"),
                observation(10, True, mode="dhw"),
                observation(30, True, mode="ready"),
                observation(40, True, mode=None),
                observation(50, False, mode="heating"),
            ],
            0,
            100,
        )
        self.assertEqual(
            result["mode_breakdown"],
            {
                "heating": {"active_seconds": 10},
                "dhw": {"active_seconds": 20},
                "unknown": {"active_seconds": 20},
            },
        )

    def test_short_cycle_threshold_is_strict_and_adjustable(self):
        samples = [
            observation(0, False),
            observation(10, True),
            observation(189, False),
            observation(200, True),
            observation(380, False),
        ]
        result = self.summarize(samples, 0, 500)
        self.assertEqual(result["completed_cycles"], 2)
        self.assertEqual(result["short_cycles"], 1)
        self.assertEqual(result["mean_cycle_seconds"], 179.5)
        self.assertEqual(self.summarize(samples, 0, 500, 181)["short_cycles"], 2)

    def test_chart_periods_use_hourly_or_daily_buckets(self):
        for days, expected_count in ((1, 24), (7, 7), (30, 30)):
            with self.subTest(days=days):
                result = self.summarize([observation(0, False)], 0, days * DAY)
                buckets = result["buckets"]
                self.assertEqual(len(buckets), expected_count)
                self.assertEqual(buckets[0]["start"], 0)
                self.assertEqual(buckets[-1]["end"], days * DAY)
                self.assertEqual(sum(b["known_seconds"] for b in buckets), days * DAY)

    def test_bucket_edges_preserve_activations_and_missing_data(self):
        result = self.summarize(
            [
                observation(3600, False),
                observation(7200, True),
                observation(8000, None),
                observation(DAY, True),
            ],
            0,
            DAY,
        )
        buckets = result["buckets"]
        self.assertIsNone(buckets[0]["activations"])
        self.assertEqual(buckets[0]["known_seconds"], 0)
        self.assertEqual(buckets[1]["activations"], 0)
        self.assertEqual(buckets[1]["known_seconds"], 3600)
        self.assertEqual(buckets[2]["activations"], 1)
        self.assertEqual(buckets[2]["known_seconds"], 800)
        self.assertIsNone(buckets[3]["activations"])
        self.assertEqual(sum(b["activations"] or 0 for b in buckets), 1)

    def test_three_consecutive_recent_complete_short_cycles_are_detected(self):
        result = self.summarize(
            [
                observation(0, False),
                observation(100, True), observation(120, False),
                observation(200, True), observation(220, False),
                observation(300, True), observation(320, False),
            ],
            0,
            1000,
        )
        self.assertEqual(result["short_cycle_streak"], 3)
        self.assertTrue(result["cycling_detected"])

    def test_long_cycle_or_gap_prevents_combining_short_runs(self):
        for interruption in (
            [observation(130, True), observation(400, False)],
            [observation(130, None), observation(400, False)],
        ):
            with self.subTest(interruption=interruption):
                result = self.summarize(
                    [
                        observation(0, False),
                        observation(100, True), observation(120, False),
                        *interruption,
                        observation(500, True), observation(520, False),
                        observation(600, True), observation(620, False),
                    ],
                    0,
                    1000,
                )
                self.assertEqual(result["short_cycle_streak"], 2)
                self.assertFalse(result["cycling_detected"])

    def test_recent_streak_retains_maximum_completed_series(self):
        result = self.summarize(
            [
                observation(0, False),
                observation(100, True), observation(120, False),
                observation(200, True), observation(220, False),
                observation(300, True), observation(320, False),
                observation(400, True), observation(600, False),
            ],
            0,
            1000,
        )
        self.assertEqual(result["short_cycle_streak"], 3)
        self.assertTrue(result["cycling_detected"])

    def test_old_cycles_and_cycles_crossing_last_hour_are_not_recent(self):
        result = self.summarize(
            [
                observation(0, False),
                observation(100, True), observation(120, False),
                observation(200, True), observation(220, False),
                observation(350, True), observation(450, False),
                observation(500, True), observation(520, False),
            ],
            0,
            4000,
        )
        self.assertEqual(result["short_cycles"], 4)
        self.assertEqual(result["short_cycle_streak"], 1)
        self.assertFalse(result["cycling_detected"])

    def test_invalid_activity_is_an_unknown_gap(self):
        result = self.summarize(
            [
                observation(0, False),
                observation(10, True),
                observation(20, "on"),
                observation(30, True),
                observation(40, False),
            ],
            0,
            50,
        )
        self.assertEqual(result["active_seconds"], 20)
        self.assertEqual(result["known_seconds"], 40)
        self.assertEqual(result["activations"], 1)
        self.assertEqual(result["completed_cycles"], 0)

    def test_invalid_timestamps_are_ignored(self):
        result = self.summarize(
            [
                observation(0, False),
                observation(float("nan"), True),
                observation(float("inf"), True),
                observation("10", True),
                observation(True, True),
            ],
            0,
            100,
        )
        self.assertEqual(result["activations"], 0)
        self.assertEqual(result["coverage_percent"], 100)

    def test_invalid_windows_and_thresholds_are_rejected(self):
        for start, end, threshold in (
            (100, 100, 180),
            (100, 0, 180),
            (0, float("inf"), 180),
            (float("nan"), 100, 180),
            (0, 100, 0),
            (0, 100, -1),
            (0, 100, float("nan")),
        ):
            with self.subTest(start=start, end=end, threshold=threshold):
                with self.assertRaises(ValueError):
                    self.summarize([], start, end, threshold)


if __name__ == "__main__":
    unittest.main()
