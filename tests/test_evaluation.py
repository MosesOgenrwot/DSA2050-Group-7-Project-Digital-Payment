import numpy as np
import pandas as pd
from src import evaluation as E


def test_daily_quota_flags_respects_quota_per_day():
    rng = np.random.default_rng(0)
    day = np.repeat(np.arange(10), 100)
    flags = E.daily_quota_flags(rng.random(1000), day, 0.05, seed=1)
    for d in range(10):
        assert flags[day == d].sum() == 5


def test_daily_quota_flags_picks_highest_scores():
    day = np.zeros(10, dtype=int)
    flags = E.daily_quota_flags(np.arange(10, dtype=float), day, 0.2, seed=0)
    assert set(np.flatnonzero(flags)) == {8, 9}


def test_capacity_summary_arithmetic():
    y = np.array([1, 0, 1, 0, 0, 0, 1, 0])
    amt = np.array([100, 10, 50, 10, 10, 10, 25, 10], dtype=float)
    flags = np.array([True, True, False, False, False, False, True, False])
    s = E.capacity_summary(y, flags, amt, review_cost=5.0)
    assert s["alerts"] == 3 and abs(s["precision"] - 2 / 3) < 1e-12 and abs(s["recall"] - 2 / 3) < 1e-12
    assert abs(s["fraud_value_caught"] - 125) < 1e-9 and abs(s["value_capture_rate"] - 125 / 175) < 1e-12
    assert abs(s["net_value"] - (125 - 15)) < 1e-9


def test_segment_baseline_uses_training_rate_for_unseen_segment():
    train = pd.DataFrame({"a": ["x"] * 50 + ["y"] * 50, "isFraud": [1] * 10 + [0] * 40 + [0] * 50})
    base = E.SegmentRateBaseline(["a"], m=10.0).fit(train)
    pred = base.predict(pd.DataFrame({"a": ["x", "y", "z"]}))
    assert pred[0] > pred[1] and abs(pred[2] - train.isFraud.mean()) < 1e-12
