import numpy as np
import pandas as pd
from src import features as F, stats_utils as S, modeling as M


def test_email_family_maps_and_flags_missing():
    out = F.email_family(pd.Series(["gmail.com", "yahoo.com.mx", "hotmail.es", "unknown-domain.xyz", None])).tolist()
    assert out == ["gmail", "yahoo", "microsoft", "other", "missing"]


def test_os_browser_device_families():
    assert F.os_family(pd.Series(["Windows 10", "iOS 11.1.2", None])).tolist() == ["windows", "ios", "missing"]
    assert F.browser_family(pd.Series(["chrome 63.0", "safari generic", None])).tolist() == ["chrome", "safari", "missing"]
    assert F.device_family(pd.Series(["iOS Device", "SM-G960F Build/PPR1", None])).tolist() == ["ios_device", "samsung", "missing"]


def test_screen_pixels_parses_resolution():
    out = F.screen_pixels(pd.Series(["1920x1080", "bad", None]))
    assert out.iloc[0] == 1920 * 1080 and np.isnan(out.iloc[1]) and np.isnan(out.iloc[2])


def test_rate_ci_brackets_the_estimate():
    lo, hi = S.rate_ci(35, 1000, B=2000, seed=1)
    assert lo < 0.035 < hi and hi - lo < 0.03


def test_risk_ratio_ci_excludes_one_for_large_difference():
    rr, (lo, hi) = S.risk_ratio_ci(80, 1000, 20, 1000, seed=2)
    assert abs(rr - 4.0) < 1e-9 and lo > 1


def test_day_blocks_resample_whole_days():
    day = np.repeat(np.arange(5), 4)
    for ix in S.day_block_indices(day, B=5, seed=0):
        assert len(ix) % 4 == 0


def test_threshold_and_metrics_on_separable_data():
    rng = np.random.default_rng(0)
    y = np.r_[np.zeros(900), np.ones(100)].astype(int)
    p = np.r_[rng.uniform(0, 0.4, 900), rng.uniform(0.6, 1.0, 100)]
    m = M.classification_metrics(y, p, M.threshold_max_f1(y, p))
    assert m["accuracy"] > 0.99 and m["tp"] + m["fn"] == 100 and abs(m["majority_accuracy"] - 0.9) < 1e-12
    r = M.ranking_metrics(y, p)
    assert r["roc_auc"] > 0.99 and r["pr_auc"] > 0.99


def test_accuracy_threshold_never_worse_than_all_negative_rule():
    rng = np.random.default_rng(1)
    y = (rng.random(2000) < 0.03).astype(int)
    p = rng.random(2000)                    # scores carry no information
    m = M.classification_metrics(y, p, M.threshold_max_accuracy(y, p))
    assert m["accuracy"] >= m["majority_accuracy"] - 1e-12


def test_accuracy_threshold_finds_separation():
    rng = np.random.default_rng(0)
    y = np.r_[np.zeros(900), np.ones(100)].astype(int)
    p = np.r_[rng.uniform(0, 0.4, 900), rng.uniform(0.6, 1.0, 100)]
    assert M.classification_metrics(y, p, M.threshold_max_accuracy(y, p))["accuracy"] > 0.99
