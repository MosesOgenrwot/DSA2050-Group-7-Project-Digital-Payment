"""Re-create the reference model on the training period and export AGGREGATED simulator inputs.

Expected-loss order = model probability x transaction amount. Two versions are exported: raw probabilities (notebook 03 and the
report headline) and isotonic-calibrated probabilities (notebook 04, used for the wide capacity grid).

Reads  : data/processed/analytic.pkl (local only, produced by notebook 01)
Writes : app/public/data/model_outputs.json  (aggregates only: no transaction-level records)

The web app never receives record-level data: it gets capacity-grid summaries, a smoothed
segment-rate table (counts and rates per business segment) and a few thresholds.
"""
import json, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))
import numpy as np, pandas as pd
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.isotonic import IsotonicRegression
from src import config as C, features as F, evaluation as E

df = pd.read_pickle(C.PROC_DIR / "analytic.pkl")
vc = pd.read_csv(C.TAB_DIR / "validation_curve.csv"); BEST = int(vc.loc[vc.val_pr_auc.idxmax(), "rounds"])
FC, FN = F.CATEGORICAL, F.NUMERIC_COMMON + F.NUMERIC_IDENTITY
tr_m, va_m, te_m = df.day <= 105, df.day.between(113, 141), df.day >= 149
cats = {c: df.loc[tr_m, c].cat.remove_unused_categories().cat.categories for c in FC}
def mk(m):
    X = df.loc[m, FC + FN].copy()
    for c in FC: X[c] = X[c].cat.set_categories(cats[c])
    return X
model = HistGradientBoostingClassifier(max_iter=BEST, learning_rate=0.08, max_leaf_nodes=31, min_samples_leaf=100, l2_regularization=1.0,
                                       categorical_features="from_dtype", early_stopping=False, random_state=C.SEED).fit(mk(tr_m), df.isFraud[tr_m])
p_va, p_te = model.predict_proba(mk(va_m))[:, 1], model.predict_proba(mk(te_m))[:, 1]
iso = IsotonicRegression(out_of_bounds="clip", y_min=1e-6, y_max=1 - 1e-6).fit(p_va, df.isFraud[va_m]); p_cal = iso.predict(p_te)

base = E.SegmentRateBaseline(["ProductCD", "card6", "has_identity", "device_type"], m=50.0).fit(df.loc[tr_m])
y, d, a = df.isFraud[te_m].values, df.day[te_m].values, df.TransactionAmt[te_m].values
orderings = {
    "Random review": np.random.default_rng(C.SEED).random(len(y)),
    "Largest amount first": a,
    "Segment-rate baseline": base.predict(df.loc[te_m]),
    "Model, probability order": p_te,
    "Model, expected-loss order": p_te * a,
    "Model, expected-loss order (calibrated)": p_cal * a}
KS = [0.005, 0.0075, 0.01, 0.015, 0.02, 0.03, 0.04, 0.05, 0.075, 0.10, 0.125, 0.15, 0.20, 0.25, 0.30]
grid = {}
for nm, sc in orderings.items():
    rows = []
    for K in KS:
        fl = E.daily_quota_flags(sc, d, K, seed=C.SEED); s = E.capacity_summary(y, fl, a, 0.0)
        rows.append({"capacity": K, "alerts": s["alerts"], "precision": s["precision"], "recall": s["recall"], "value_capture": s["value_capture_rate"], "fraud_value_caught": s["fraud_value_caught"]})
    grid[nm] = rows
tbl = base.table_.reset_index(); tbl.columns = ["ProductCD", "card6", "has_identity", "device_type", "fraud_cases", "n", "smoothed_rate"]
for c in ["ProductCD", "card6", "device_type"]: tbl[c] = tbl[c].astype(str)
lo_q, hi_q = np.quantile(df.TransactionAmt[tr_m], [0.10, 0.90])
out = {"test": {"days": int(len(np.unique(d))), "transactions": int(len(y)), "fraud_cases": int(y.sum()), "fraud_rate": float(y.mean()), "fraud_value": float(a[y == 1].sum())},
       "grid": grid, "segments": tbl.to_dict("records"), "segment_prior": float(base.p0_), "segment_m": 50.0,
       "amount_thresholds": {"low": float(lo_q), "high": float(hi_q)}, "boosting_rounds": BEST}
(ROOT / "app" / "public" / "data").mkdir(parents=True, exist_ok=True)
(ROOT / "app" / "public" / "data" / "model_outputs.json").write_text(json.dumps(out, indent=1))
print("exported", len(tbl), "segments;", {k: round(v[4]["precision"], 3) for k, v in grid.items()})
