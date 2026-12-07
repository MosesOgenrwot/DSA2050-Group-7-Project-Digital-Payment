"""Export a small before and after processing preview for the web app.

Reads   data/raw/*.csv and data/processed/analytic.pkl (local only).
Writes  app/public/data/preview.json.

Only a handful of rows are exported, ten by default, and none with --rows 0. Alongside the rows the file holds
column counts and missing-value summaries for the whole table. The competition data licence does not allow the
dataset to be redistributed, so keep the excerpt small and check with your instructor before publishing it.
"""
import argparse, json, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))
import numpy as np, pandas as pd
from src import config as C, history as H

ap = argparse.ArgumentParser(); ap.add_argument("--rows", type=int, default=10); args = ap.parse_args()
OUT = ROOT / "app" / "public" / "data"; OUT.mkdir(parents=True, exist_ok=True)
an = pd.read_pickle(C.PROC_DIR / "analytic.pkl")
n_after_cols = int(an.shape[1])
an["hist_n_prior"] = H.add_history_features(an)["hist_n_prior"]
raw_cols_t = ["TransactionID", "isFraud", "TransactionDT", "TransactionAmt", "ProductCD", "card4", "card6", "P_emaildomain", "addr1", "C1", "D1", "M4"]
raw_cols_i = ["DeviceType", "DeviceInfo", "id_30", "id_31"]
proc_cols = ["TransactionID", "isFraud", "day", "hour_of_cycle", "TransactionAmt", "log_amt", "ProductCD", "card6", "p_email_family", "has_identity", "device_type", "os_family", "browser_family", "device_family", "M4", "n_missing_D", "hist_n_prior"]
before, after = [], []
if args.rows > 0:
    rng = np.random.default_rng(C.SEED)
    fraud_ids = an.loc[an.isFraud == 1, "TransactionID"].values; legit_ids = an.loc[an.isFraud == 0, "TransactionID"].values
    nf = max(1, args.rows // 5)
    ids = list(rng.choice(fraud_ids, nf, replace=False)) + list(rng.choice(legit_ids, args.rows - nf, replace=False))
    wanted = set(ids)
    t = pd.read_csv(C.TRANSACTION_CSV, usecols=raw_cols_t, dtype={"M4": "string"}); t = t[t.TransactionID.isin(wanted)]
    i = pd.read_csv(C.IDENTITY_CSV, usecols=["TransactionID"] + raw_cols_i); i = i[i.TransactionID.isin(wanted)]
    raw = t.merge(i, on="TransactionID", how="left").set_index("TransactionID").loc[ids].reset_index()
    proc = an.set_index("TransactionID").loc[ids].reset_index()[proc_cols]
    clean = lambda df: json.loads(df.astype(object).where(df.notna(), None).to_json(orient="records"))
    before, after = clean(raw[raw_cols_t + raw_cols_i]), clean(proc)
mt = pd.read_csv(C.TAB_DIR / "missingness_all_transaction_columns.csv", index_col=0)
mi = pd.read_csv(C.TAB_DIR / "missingness_identity_columns.csv", index_col=0)
n_raw_t, n_raw_i = len(mt), len(mi) + 1
rows = int(pd.read_csv(C.TAB_DIR / "raw_manifest.csv").data_rows.iloc[0])
n_id = int((an.has_identity == 1).sum())
raw_missing = float((mt.missing_share.sum() * rows + mi.missing_share.sum() * n_id) / (rows * (n_raw_t - 1) + n_id * (n_raw_i - 1)))
proc_missing = float(an.drop(columns=["TransactionID"]).isna().mean().mean())
summary = {"rows_before": rows, "rows_after": int(len(an)), "columns_before_transaction": n_raw_t, "columns_before_identity": n_raw_i, "columns_after": n_after_cols,
           "mean_missing_before": raw_missing, "mean_missing_after": proc_missing, "columns_loaded_to_database": len(C.TXN_LOAD_COLS), "v_columns_not_modelled": 339}
steps = [
 {"step": "Join", "detail": "Transactions and identity records are joined on TransactionID with a left join, so every transaction is kept."},
 {"step": "Time fields", "detail": "TransactionDT becomes day, hour of cycle and weekday of cycle. It is an offset from an unknown start time, so these describe cycles and not calendar dates."},
 {"step": "Amount", "detail": "A log transform handles the long right tail. Nothing is removed as an outlier."},
 {"step": "Card type", "detail": "Two near-empty levels are merged into other, and missing values become an explicit category."},
 {"step": "Email domains", "detail": "Hundreds of domains are grouped into provider families so that a model learns provider-level patterns."},
 {"step": "Device strings", "detail": "Free-text operating system, browser and device descriptions are reduced to a few families."},
 {"step": "Match flags", "detail": "T and F flags become 1 and 0. Field M4 uses the labels M0, M1 and M2, so it is kept as a category."},
 {"step": "Missing values", "detail": "Missing values are kept and not filled in, because missingness carries information and tree models handle it directly."},
 {"step": "History", "detail": "The number of earlier payments by the same card and billing address is counted using only earlier rows."}]
out = {"before": before, "after": after, "summary": summary, "dtypes": an.dtypes.astype(str).value_counts().to_dict(), "steps": steps, "rows_exported": len(before)}
(OUT / "preview.json").write_text(json.dumps(out)); print("preview.json:", len(before), "rows;", summary)
