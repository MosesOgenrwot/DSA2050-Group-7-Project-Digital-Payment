import numpy as np
import pandas as pd
from src import history as H


def make_df(n=400, seed=3):
    rng = np.random.default_rng(seed)
    df = pd.DataFrame({
        "card1": rng.integers(1, 6, n), "card2": rng.integers(100, 103, n), "card3": 150, "card5": 226, "addr1": rng.integers(300, 303, n).astype(float),
        "TransactionDT": np.sort(rng.integers(86400, 86400 * 120, n)), "TransactionAmt": rng.gamma(2.0, 40.0, n).round(2), "isFraud": (rng.random(n) < 0.05).astype(int)})
    df.loc[df.index[::17], "addr1"] = np.nan
    return df


def test_history_matches_brute_force():
    df = make_df(); h = H.add_history_features(df)
    for i in np.random.default_rng(0).choice(len(df), 60, replace=False):
        for k, v in H.brute_force_row(df, i).items():
            x = h[k].iloc[i]
            assert (np.isnan(v) and np.isnan(x)) or abs(v - x) < 1e-3 * max(1, abs(v)), (i, k, v, x)


def test_first_transaction_of_each_entity_has_no_history():
    df = make_df(); h = H.add_history_features(df)
    first = df.groupby(H.entity_codes(df)).TransactionDT.transform("min") == df.TransactionDT
    assert (h.loc[first, "hist_n_prior"] == 0).all()


def test_label_maturity_delay_blocks_recent_labels():
    df = make_df()
    long_delay, short_delay = H.add_history_features(df, delay_days=30), H.add_history_features(df, delay_days=1)
    assert (short_delay.hist_fraud_mature >= long_delay.hist_fraud_mature).all()
