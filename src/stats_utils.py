"""Uncertainty utilities: bootstrap intervals for rates, medians, and day-clustered statistics."""
import numpy as np
import pandas as pd


def rate_ci(k, n, B=2000, alpha=0.05, seed=0):
    """Percentile bootstrap CI for a proportion.

    Resampling n Bernoulli draws with replacement from k successes and n-k failures is
    exactly Binomial(n, k/n), so we draw it directly (identical distribution, far faster).
    """
    rng = np.random.default_rng(seed)
    draws = rng.binomial(n, k / n, size=B) / n
    return np.quantile(draws, [alpha / 2, 1 - alpha / 2])


def group_rates(df, by, target="isFraud", min_n=500, B=2000, seed=0):
    """Fraud rate with 95% bootstrap CI per group; groups below min_n are dropped."""
    g = df.groupby(by, observed=True)[target].agg(n="size", k="sum").reset_index()
    g = g[g["n"] >= min_n].copy()
    lo, hi = [], []
    for i, r in enumerate(g.itertuples()):
        a, b = rate_ci(r.k, r.n, B=B, seed=seed + i)
        lo.append(a)
        hi.append(b)
    g["rate"] = g["k"] / g["n"]
    g["lo"], g["hi"] = lo, hi
    return g


def bootstrap_stat(x, func, B=1000, alpha=0.05, seed=0):
    rng = np.random.default_rng(seed)
    x = np.asarray(x)
    stats = np.empty(B)
    for b in range(B):
        stats[b] = func(x[rng.integers(0, len(x), len(x))])
    return func(x), np.quantile(stats, [alpha / 2, 1 - alpha / 2])


def risk_ratio_ci(k1, n1, k0, n0, B=4000, alpha=0.05, seed=0):
    rng = np.random.default_rng(seed)
    r1 = rng.binomial(n1, k1 / n1, B) / n1
    r0 = rng.binomial(n0, k0 / n0, B) / n0
    rr = r1 / r0
    return (k1 / n1) / (k0 / n0), np.quantile(rr, [alpha / 2, 1 - alpha / 2])


def day_block_indices(day_values, B=500, seed=0):
    """Yield index arrays for a day-clustered bootstrap (whole days resampled with replacement).

    Transactions inside one day are correlated (shared campaigns, drift), so resampling
    rows independently would understate uncertainty.
    """
    rng = np.random.default_rng(seed)
    day_values = np.asarray(day_values)
    days = np.unique(day_values)
    where = {d: np.flatnonzero(day_values == d) for d in days}
    for _ in range(B):
        pick = rng.choice(days, size=len(days), replace=True)
        yield np.concatenate([where[d] for d in pick])
