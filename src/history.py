"""Leakage-safe, past-only entity-history features.

For every transaction we summarise the *earlier* behaviour of the same card-address entity.
Only rows with a strictly earlier TransactionDT are used. Label-based features additionally
respect a label-maturity delay: a past transaction's fraud label is used only if the
transaction is at least `delay_days` older than the current one (chargebacks arrive late).
All features are computed with sorted arrays and binary search, so they are vectorised.
"""
import numpy as np
import pandas as pd

ENTITY_COLS = ["card1", "card2", "card3", "card5", "addr1"]
HIST_FEATURES = ["hist_n_prior", "hist_secs_since_prev", "hist_mean_prior_amt", "hist_amt_ratio",
                 "hist_n_24h", "hist_fraud_mature", "hist_fraud_rate_mature"]


def entity_codes(df):
    key = df[ENTITY_COLS[0]].astype(str)
    for c in ENTITY_COLS[1:]:
        key = key + "|" + df[c].astype(str)
    codes = pd.factorize(key)[0].astype(np.int64)
    # Rows with any missing key field do not identify an entity: give each its own code (no history).
    bad = df[ENTITY_COLS].isna().any(axis=1).values
    codes[bad] = codes.max() + 1 + np.arange(bad.sum())
    return codes


def add_history_features(df, delay_days=30, prior_rate=0.035, m=20.0):
    uid = entity_codes(df)
    dt = df["TransactionDT"].values.astype(np.int64)
    y = df["isFraud"].values.astype(np.int64)
    amt = df["TransactionAmt"].values.astype(np.float64)
    n = len(df)
    order = np.lexsort((dt, uid))
    u, d, yy, aa = uid[order], dt[order], y[order], amt[order]
    combo = u * 10**9 + d
    idx = np.arange(n)
    first = np.r_[True, u[1:] != u[:-1]]
    start = np.maximum.accumulate(np.where(first, idx, 0))
    cumy = np.r_[0, np.cumsum(yy)]
    cuma = np.r_[0.0, np.cumsum(aa)]

    left = np.searchsorted(combo, combo, side="left")            # first row with same (uid, dt): rows before it are strictly earlier
    n_prior = left - start
    has = n_prior > 0
    prev_dt = np.where(has, d[np.maximum(left - 1, 0)], np.nan)
    secs = np.where(has, d - prev_dt, np.nan)
    mean_prior = np.where(has, (cuma[left] - cuma[start]) / np.maximum(n_prior, 1), np.nan)
    ratio = np.where(has, aa / mean_prior, np.nan)
    l24 = np.searchsorted(combo, combo - 86400, side="left")
    n24 = left - np.maximum(l24, start)
    lm = np.searchsorted(combo, combo - delay_days * 86400, side="right")
    lm = np.minimum(lm, left)
    n_mat = np.maximum(lm - start, 0)
    f_mat = np.where(n_mat > 0, cumy[lm] - cumy[start], 0)
    rate = (f_mat + m * prior_rate) / (n_mat + m)

    out = pd.DataFrame(index=df.index)
    for name, vals in [("hist_n_prior", n_prior), ("hist_secs_since_prev", secs), ("hist_mean_prior_amt", mean_prior),
                       ("hist_amt_ratio", ratio), ("hist_n_24h", n24), ("hist_fraud_mature", f_mat), ("hist_fraud_rate_mature", rate)]:
        arr = np.empty(n, dtype=np.float32); arr[order] = vals; out[name] = arr
    return out


def brute_force_row(df, i, delay_days=30):
    """Slow reference implementation for a single row, used only in tests."""
    r = df.iloc[i]
    if r[ENTITY_COLS].isna().any():
        return {"hist_n_prior": 0, "hist_n_24h": 0, "hist_fraud_mature": 0, "hist_mean_prior_amt": np.nan}
    same = np.ones(len(df), bool)
    for c in ENTITY_COLS:
        same &= (df[c].values == r[c])
    past = same & (df["TransactionDT"].values < r["TransactionDT"])
    mature = same & (df["TransactionDT"].values <= r["TransactionDT"] - delay_days * 86400)
    n_p = int(past.sum())
    return {"hist_n_prior": n_p,
            "hist_n_24h": int((past & (df["TransactionDT"].values >= r["TransactionDT"] - 86400)).sum()),
            "hist_fraud_mature": int(df["isFraud"].values[mature].sum()),
            "hist_mean_prior_amt": float(df["TransactionAmt"].values[past].mean()) if n_p else np.nan}
