"""Shared modelling helpers: preprocessing for linear and neural models, threshold selection and metric tables."""
import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.metrics import (average_precision_score, brier_score_loss, log_loss, precision_recall_curve, roc_auc_score, roc_curve)
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, QuantileTransformer

from . import stats_utils as S


def make_linear_preprocessor(cat_cols, num_cols):
    """Numeric columns are quantile-normalised, filled with 0 and given missing-value indicators.
    Categorical columns are one-hot encoded with rare levels pooled. Used by logistic regression and the neural network."""
    num = Pipeline([
        ("quantile", QuantileTransformer(n_quantiles=200, output_distribution="normal", subsample=200_000, random_state=0)),
        ("impute", SimpleImputer(strategy="constant", fill_value=0.0, add_indicator=True)),
    ])
    cat = OneHotEncoder(handle_unknown="ignore", min_frequency=200, sparse_output=False, dtype=np.float32)
    return ColumnTransformer([("num", num, list(num_cols)), ("cat", cat, list(cat_cols))], remainder="drop", verbose_feature_names_out=False)


def threshold_max_f1(y, p):
    """Probability threshold that maximises F1. It is chosen on validation data only."""
    prec, rec, thr = precision_recall_curve(y, p)
    f1 = 2 * prec[:-1] * rec[:-1] / np.maximum(prec[:-1] + rec[:-1], 1e-12)
    return float(thr[int(np.argmax(f1))])


def threshold_max_accuracy(y, p):
    """Probability threshold that maximises accuracy. It is chosen on validation data only.
    The rule of calling every payment legitimate is always a candidate, so the result never scores below it."""
    y = np.asarray(y).astype(int); p = np.asarray(p, dtype=float)
    order = np.argsort(-p); ys, ps = y[order], p[order]
    n, pos = len(y), int(y.sum())
    acc = (np.cumsum(ys) + (n - pos) - np.cumsum(1 - ys)) / n
    k = int(np.argmax(acc))
    return float(ps[0] + 1e-9) if (n - pos) / n >= acc[k] else float(ps[k])


def classification_metrics(y, p, thr):
    y = np.asarray(y).astype(int)
    pred = (np.asarray(p) >= thr).astype(int)
    tp = int(((pred == 1) & (y == 1)).sum()); fp = int(((pred == 1) & (y == 0)).sum())
    tn = int(((pred == 0) & (y == 0)).sum()); fn = int(((pred == 0) & (y == 1)).sum())
    prec = tp / (tp + fp) if tp + fp else 0.0
    rec = tp / (tp + fn) if tp + fn else 0.0
    spec = tn / (tn + fp) if tn + fp else 0.0
    return {"threshold": float(thr), "accuracy": (tp + tn) / len(y), "precision": prec, "recall": rec,
            "f1": 2 * prec * rec / (prec + rec) if prec + rec else 0.0, "specificity": spec,
            "balanced_accuracy": (rec + spec) / 2, "majority_accuracy": 1 - y.mean(), "tp": tp, "fp": fp, "tn": tn, "fn": fn}


def ranking_metrics(y, p):
    p = np.clip(np.asarray(p, dtype=float), 1e-6, 1 - 1e-6)
    return {"roc_auc": float(roc_auc_score(y, p)), "pr_auc": float(average_precision_score(y, p)),
            "brier": float(brier_score_loss(y, p)), "log_loss": float(log_loss(y, p))}


def day_clustered_ci(y, p, day, B=200, seed=0):
    """95% day-clustered bootstrap intervals for ROC-AUC and PR-AUC."""
    y = np.asarray(y); p = np.asarray(p)
    roc, pr = [], []
    for ix in S.day_block_indices(day, B=B, seed=seed):
        if y[ix].sum() == 0:
            continue
        roc.append(roc_auc_score(y[ix], p[ix])); pr.append(average_precision_score(y[ix], p[ix]))
    q = lambda a: (float(np.quantile(a, 0.025)), float(np.quantile(a, 0.975)))
    return {"roc_ci": q(roc), "pr_ci": q(pr)}


def curve_points(y, p, kind, n=60):
    """Down-sampled ROC or precision-recall curve for plotting. The kind is roc or pr."""
    if kind == "roc":
        x, v, _ = roc_curve(y, p)
    else:
        v, x, _ = precision_recall_curve(y, p)
    idx = np.unique(np.linspace(0, len(x) - 1, n).astype(int))
    return x[idx], v[idx]
