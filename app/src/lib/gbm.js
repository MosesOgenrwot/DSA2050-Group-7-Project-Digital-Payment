/**
 * Inference for the exported gradient-boosting trees (scikit-learn HistGradientBoostingClassifier, numeric splits only).
 * Same traversal as scikit-learn's raw-data predictor: missing values follow `m`, otherwise `x <= threshold` goes left.
 * The trees come from app/public/data/app_model.json, so retraining the model and re-exporting updates the app.
 */
export function predictProba(model, x) {
  let raw = model.baseline;
  for (const t of model.trees) {
    let i = 0;
    while (t.l[i] !== -1) {
      const v = x[t.f[i]];
      const goLeft = v === null || v === undefined || Number.isNaN(v) ? t.m[i] === 1 : v <= t.t[i];
      i = goLeft ? t.l[i] : t.r[i];
    }
    raw += t.v[i];
  }
  return 1 / (1 + Math.exp(-raw));
}

/** Percentile (0 to 100) of a score within the test-period score distribution (101 quantile points). */
export function percentileOf(quantiles, p) {
  if (p <= quantiles[0]) return 0;
  if (p >= quantiles[quantiles.length - 1]) return 100;
  let lo = 0, hi = quantiles.length - 1;
  while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (quantiles[mid] <= p) lo = mid; else hi = mid; }
  const span = quantiles[hi] - quantiles[lo];
  return lo + (span > 0 ? (p - quantiles[lo]) / span : 0);
}

/** Score threshold that flags the top `k` share of payments (linear interpolation on the exported capacity grid). */
export function thresholdAt(caps, k) {
  if (k <= caps[0].capacity) return caps[0].threshold;
  const last = caps[caps.length - 1];
  if (k >= last.capacity) return last.threshold;
  for (let i = 1; i < caps.length; i++) {
    if (k <= caps[i].capacity) { const a = caps[i - 1], b = caps[i]; return a.threshold + ((k - a.capacity) / (b.capacity - a.capacity)) * (b.threshold - a.threshold); }
  }
  return last.threshold;
}
