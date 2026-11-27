"""Capacity-constrained evaluation: precision/recall at a review quota, value, subgroup audit."""
import numpy as np
import pandas as pd
from sklearn.metrics import average_precision_score, roc_auc_score


def daily_quota_flags(score, day, frac, seed=0):
    """Flag the top `frac` of each day's transactions by score (ties broken at random, seeded).

    This mirrors how an operations team works: a fixed number of reviews per day,
    not a global score threshold.
    """
    rng = np.random.default_rng(seed)
    score = np.asarray(score, dtype=float)
    jitter = score + rng.random(len(score)) * 1e-9
    flags = np.zeros(len(score), dtype=bool)
    day = np.asarray(day)
    order = np.argsort(day, kind="stable")
    d_sorted = day[order]
    bounds = np.flatnonzero(np.diff(d_sorted)) + 1
    for idx in np.split(order, bounds):
        k = max(int(np.ceil(frac * len(idx))), 1)
        top = idx[np.argsort(-jitter[idx])[:k]]
        flags[top] = True
    return flags


def capacity_summary(y, flags, amount=None, review_cost=5.0):
    y = np.asarray(y)
    tp = int((flags & (y == 1)).sum())
    n_flag = int(flags.sum())
    out = {
        "alerts": n_flag,
        "precision": tp / n_flag if n_flag else np.nan,
        "recall": tp / y.sum() if y.sum() else np.nan,
        "lift": (tp / n_flag) / y.mean() if n_flag else np.nan,
    }
    if amount is not None:
        amount = np.asarray(amount)
        caught = float(amount[flags & (y == 1)].sum())
        total = float(amount[y == 1].sum())
        out.update({
            "fraud_value_caught": caught,
            "value_capture_rate": caught / total if total else np.nan,
            "net_value": caught - review_cost * n_flag,
        })
    return out


def rank_metrics(y, score):
    return {"pr_auc": average_precision_score(y, score), "roc_auc": roc_auc_score(y, score)}


class SegmentRateBaseline:
    """Transparent baseline: m-estimate smoothed fraud rate per segment of a few business fields."""

    def __init__(self, keys, m=50.0):
        self.keys, self.m = keys, m

    def fit(self, df, target="isFraud"):
        self.p0_ = df[target].mean()
        g = df.groupby(self.keys, observed=True)[target].agg(["sum", "count"])
        g["rate"] = (g["sum"] + self.m * self.p0_) / (g["count"] + self.m)
        self.table_ = g
        return self

    def predict(self, df):
        key = df[self.keys].copy()
        for c in self.keys:
            key[c] = key[c].astype(str)
        tbl = self.table_["rate"].copy()
        tbl.index = tbl.index.map(lambda t: tuple(map(str, t)) if isinstance(t, tuple) else (str(t),))
        keys = list(map(tuple, key.values))
        return np.array([tbl.get(k, self.p0_) for k in keys], dtype=float)


def subgroup_audit(df, flags, group_cols, y_col="isFraud", min_n=2000):
    rows = []
    overall_alert = flags.mean()
    for col in group_cols:
        for lvl, idx in df.groupby(col, observed=True).indices.items():
            if len(idx) < min_n:
                continue
            y = df[y_col].values[idx]
            f = flags[idx]
            tp = (f & (y == 1)).sum()
            fp = (f & (y == 0)).sum()
            rows.append({
                "attribute": col, "group": str(lvl), "n": len(idx), "fraud_rate": y.mean(),
                "alert_rate": f.mean(), "alert_ratio_vs_overall": f.mean() / overall_alert,
                "recall": tp / y.sum() if y.sum() else np.nan,
                "precision": tp / f.sum() if f.sum() else np.nan,
                "false_positive_rate": fp / (y == 0).sum(),
            })
    return pd.DataFrame(rows)
