"""Train the INTERPRETABLE app model and export it for in-browser scoring.

The reference candidate of the report uses 99 fields (many masked) and cannot be driven from a web form.
This script trains a second gradient-boosting model on a short list of fields a user can actually enter,
exports its trees to JSON, and writes everything the app needs to show live scores, a model card and
simulator curves. Re-run it (via refresh_app.py) after any change to the data or the analysis.

Reads  : data/processed/analytic.pkl (local only)
Writes : app/public/data/app_model.json   (trees, feature specs, metrics, score quantiles, calibration,
                                           importance, simulator grids, and synthetic parity tests; NO records)
"""
import json, sys, datetime as dt
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))
import numpy as np, pandas as pd
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.metrics import average_precision_score, roc_auc_score
from src import config as C, evaluation as E, history as H

OUT = ROOT / "app" / "public" / "data"; OUT.mkdir(parents=True, exist_ok=True)
df = pd.read_pickle(C.PROC_DIR / "analytic.pkl")
df["hist_n_prior"] = H.add_history_features(df)["hist_n_prior"]
df["entity_missing"] = df[H.ENTITY_COLS].isna().any(axis=1).astype("int8")
tr_m, va_m, te_m = (df.day <= 105).values, df.day.between(113, 141).values, (df.day >= 149).values
y = df.isFraud.values

CAT = ["ProductCD", "card4", "card6", "p_email_family", "device_type", "os_family", "browser_family", "device_family"]
NUM = ["TransactionAmt", "hour_of_cycle", "weekday_of_cycle", "has_identity", "email_mismatch", "entity_missing", "hist_n_prior", "amt_has_cents"]
IDENTITY_ONLY = ["device_type", "os_family", "browser_family", "device_family"]
LABELS = {"ProductCD": "Product code", "card4": "Card network", "card6": "Card type", "p_email_family": "Purchaser email provider", "device_type": "Device type",
          "os_family": "Operating system", "browser_family": "Browser", "device_family": "Device family", "TransactionAmt": "Amount",
          "hour_of_cycle": "Hour of daily cycle", "weekday_of_cycle": "Day of weekly cycle", "has_identity": "Device record exists", "email_mismatch": "Purchaser and recipient email domains differ",
          "entity_missing": "Card or billing-address details missing", "hist_n_prior": "Earlier payments by this card-address", "amt_has_cents": "Amount has cents/decimals"}
PRETTY = {"missing": "Not recorded", "ios_device": "iOS device", "windows_pc": "Windows PC", "macos": "macOS", "other_android": "Other Android", "us_isp": "US internet provider",
          "microsoft_browser": "Microsoft browser", "samsung_browser": "Samsung browser", "american express": "American Express", "discover": "Discover", "mastercard": "Mastercard", "visa": "Visa"}
MIN_N = 200

enc, spec = {}, []
for c in CAT:
    s = df.loc[tr_m, [c, "isFraud"]].assign(v=df.loc[tr_m, c].astype(str)).groupby("v").isFraud.agg(["mean", "size"])
    s = s[s["size"] >= MIN_N].sort_values("mean")
    enc[c] = {lvl: i for i, lvl in enumerate(s.index)}
    modal = s["size"].idxmax()
    spec.append({"name": c, "label": LABELS[c], "kind": "categorical", "identity_only": c in IDENTITY_ONLY, "default": enc[c][modal],
                 "options": [{"label": PRETTY.get(l, l.replace("_", " ").capitalize() if l != l.upper() else l), "raw": l, "value": enc[c][l], "n": int(s.loc[l, "size"]), "fraud_rate": float(s.loc[l, "mean"])} for l in s.index]})

def matrix(mask):
    X = pd.DataFrame(index=df.index[mask])
    for c in CAT: X[c] = df.loc[mask, c].astype(str).map(enc[c]).astype("float32")
    for c in NUM: X[c] = df.loc[mask, c].astype("float32")
    return X[CAT + NUM]
Xtr, Xva, Xte = matrix(tr_m), matrix(va_m), matrix(te_m)
q = lambda c, p: float(np.quantile(df.loc[tr_m, c], p))
spec += [
 {"name": "TransactionAmt", "label": LABELS["TransactionAmt"], "kind": "number", "min": 0, "max": round(q("TransactionAmt", 0.999)), "step": 0.01, "default": round(q("TransactionAmt", 0.5), 2), "help": "Same currency as the data (documented as US dollars)"},
 {"name": "hour_of_cycle", "label": LABELS["hour_of_cycle"], "kind": "slider", "min": 0, "max": 23, "step": 1, "default": 12, "help": "A position in the daily cycle, not clock time"},
 {"name": "weekday_of_cycle", "label": LABELS["weekday_of_cycle"], "kind": "slider", "min": 0, "max": 6, "step": 1, "default": 3, "help": "A position in the weekly cycle, not a named weekday"},
 {"name": "has_identity", "label": LABELS["has_identity"], "kind": "binary", "default": 0, "help": "A device/identity record was captured for this payment"},
 {"name": "email_mismatch", "label": LABELS["email_mismatch"], "kind": "binary", "default": 0},
 {"name": "entity_missing", "label": LABELS["entity_missing"], "kind": "binary", "default": 0, "help": "Card or billing-address fields missing, so the card-address entity cannot be identified"},
 {"name": "hist_n_prior", "label": LABELS["hist_n_prior"], "kind": "number", "min": 0, "max": 500, "step": 1, "default": 0, "help": "Count of earlier payments by the same card and billing address"},
 {"name": "amt_has_cents", "label": LABELS["amt_has_cents"], "kind": "binary", "default": 0}]
order = {s["name"]: i for i, s in enumerate(spec)}; spec = sorted(spec, key=lambda s: [*CAT, *NUM].index(s["name"]))

def make(n):
    return HistGradientBoostingClassifier(max_iter=n, learning_rate=0.06, max_leaf_nodes=15, min_samples_leaf=200, l2_regularization=1.0, early_stopping=False, random_state=C.SEED)
m0 = make(400).fit(Xtr, y[tr_m]); best, bap = 0, -1
for i, p in enumerate(m0.staged_predict_proba(Xva), 1):
    if i % 10 == 0:
        ap = average_precision_score(y[va_m], p[:, 1])
        if ap > bap: best, bap = i, ap
model = make(best).fit(Xtr, y[tr_m]); print("rounds", best, "val PR-AUC", round(bap, 4))

def export_trees(m):
    trees = []
    for pr in m._predictors:
        nd = pr[0].nodes; n = len(nd)
        trees.append({"f": [int(v) if not leaf else -1 for v, leaf in zip(nd["feature_idx"], nd["is_leaf"])], "t": [float(v) for v in nd["num_threshold"]], "l": [int(v) if not leaf else -1 for v, leaf in zip(nd["left"], nd["is_leaf"])],
                      "r": [int(v) if not leaf else -1 for v, leaf in zip(nd["right"], nd["is_leaf"])], "m": [int(v) for v in nd["missing_go_to_left"]], "v": [float(v) for v in nd["value"]]})
    return trees
trees = export_trees(model); baseline = float(np.ravel(model._baseline_prediction)[0])
def py_predict(row):
    raw = baseline
    for t in trees:
        i = 0
        while t["l"][i] != -1:
            x = row[t["f"][i]]; left = bool(t["m"][i]) if np.isnan(x) else x <= t["t"][i]; i = t["l"][i] if left else t["r"][i]
        raw += t["v"][i]
    return 1 / (1 + np.exp(-raw))

p_te = model.predict_proba(Xte)[:, 1]; p_va = model.predict_proba(Xva)[:, 1]
yt, dt_, at = y[te_m], df.day.values[te_m], df.TransactionAmt.values[te_m]
metrics = {"pr_auc": float(average_precision_score(yt, p_te)), "roc_auc": float(roc_auc_score(yt, p_te)), "val_pr_auc": float(bap), "rounds": int(best)}
for K in [0.01, 0.02, 0.05]:
    s = E.capacity_summary(yt, E.daily_quota_flags(p_te, dt_, K, seed=C.SEED), at, 5.0); metrics[f"capacity_{int(K*100)}"] = {k: float(v) for k, v in s.items()}
KS = [0.005, 0.0075, 0.01, 0.015, 0.02, 0.03, 0.04, 0.05, 0.075, 0.10, 0.125, 0.15, 0.20, 0.25, 0.30]; grid = {}
for nm, sc in {"App model, probability order": p_te, "App model, expected-loss order": p_te * at}.items():
    rows = []
    for K in KS:
        s = E.capacity_summary(yt, E.daily_quota_flags(sc, dt_, K, seed=C.SEED), at, 0.0)
        rows.append({"capacity": K, "alerts": s["alerts"], "precision": s["precision"], "recall": s["recall"], "value_capture": s["value_capture_rate"], "fraud_value_caught": s["fraud_value_caught"]})
    grid[nm] = rows
pct_scores = np.quantile(p_te, np.linspace(0, 1, 101)); caps = [{"capacity": K, "threshold": float(np.quantile(p_te, 1 - K))} for K in KS]
binq = pd.qcut(pd.Series(p_te).rank(method="first"), 10, labels=False)
calib = pd.DataFrame({"p": p_te, "y": yt, "b": binq}).groupby("b").agg(predicted=("p", "mean"), observed=("y", "mean"), n=("y", "size")).reset_index(drop=True).to_dict("records")
rng = np.random.default_rng(C.SEED); imp = []
base_ap = average_precision_score(y[va_m], p_va)
for c in CAT + NUM:
    drops = []
    for _ in range(3):
        Xp = Xva.copy(); Xp[c] = Xp[c].values[rng.permutation(len(Xp))]; drops.append(base_ap - average_precision_score(y[va_m], model.predict_proba(Xp)[:, 1]))
    imp.append({"feature": c, "label": LABELS[c], "pr_auc_drop": float(np.mean(drops))})
imp.sort(key=lambda r: -r["pr_auc_drop"])

# synthetic parity cases (NOT real records): random valid inputs, with some unknowns
parity = []
for _ in range(40):
    row = []
    for s in spec:
        if rng.random() < 0.08: row.append(float("nan")); continue
        if s["kind"] == "categorical": row.append(float(rng.choice([o["value"] for o in s["options"]])))
        elif s["kind"] in ("binary",): row.append(float(rng.integers(0, 2)))
        elif s["kind"] == "slider": row.append(float(rng.integers(s["min"], s["max"] + 1)))
        else: row.append(float(round(rng.uniform(s["min"], s["max"] / 4), 2)))
    parity.append(row)
P = np.array(parity, dtype=np.float32); exp = model.predict_proba(pd.DataFrame(P, columns=CAT + NUM))[:, 1]
mine = np.array([py_predict(r) for r in P]); assert np.max(np.abs(mine - exp)) < 1e-6, f"tree export mismatch {np.max(np.abs(mine-exp))}"
print("python tree-walk parity OK, max diff", float(np.max(np.abs(mine - exp))))
out = {"name": "Interpretable app model (gradient boosting on 16 enterable fields)", "trained_at": dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds"),
       "training": {"rows": int(tr_m.sum()), "fraud_rate": float(y[tr_m].mean()), "period_days": "1-105", "validation_days": "113-141", "test_days": "149-182"},
       "features": spec, "trees": trees, "baseline": baseline, "metrics": metrics, "score_percentiles": [float(v) for v in pct_scores], "capacity_thresholds": caps,
       "calibration": calib, "importance": imp, "grid": grid, "parity": [{"x": [None if np.isnan(v) else float(v) for v in r], "p": float(p)} for r, p in zip(parity, exp)]}
(OUT / "app_model.json").write_text(json.dumps(out))
print("app_model.json", round((OUT / "app_model.json").stat().st_size / 1024), "KB;", {k: round(v, 3) for k, v in metrics.items() if isinstance(v, float)})
