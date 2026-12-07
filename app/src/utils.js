export const pct = (v, d = 1) => (v === null || v === undefined || Number.isNaN(v) ? "n/a" : `${(v * 100).toFixed(d)}%`);
export const num = (v, d = 0) => (v === null || v === undefined || Number.isNaN(v) ? "n/a" : Number(v).toLocaleString("en-US", { maximumFractionDigits: d, minimumFractionDigits: d }));
export const money = (v, d = 0) => (v === null || v === undefined || Number.isNaN(v) ? "n/a" : `${v < 0 ? "-" : ""}${Math.abs(v).toLocaleString("en-US", { maximumFractionDigits: d, minimumFractionDigits: d })}`);

// Colour palette used by the charts. The keys match the first version so older charts keep their meaning.
export const COLORS = { navy: "#4C1D95", violet: "#7C3AED", blue: "#0891B2", teal: "#059669", lime: "#65A30D", red: "#DB2777", orange: "#EA580C", amber: "#D97706", sky: "#38BDF8", slate: "#94A3B8", ink: "#1E1B4B", grey: "#64748B", pink: "#DB2777" };
export const MODEL_COLORS = ["#94A3B8", "#0891B2", "#EA580C", "#7C3AED", "#65A30D", "#DB2777"];

/** Linear interpolation of a grid sorted by capacity at capacity k, clamped to the grid range. */
export function interp(grid, k, key) {
  if (k <= grid[0].capacity) return grid[0][key];
  const last = grid[grid.length - 1];
  if (k >= last.capacity) return last[key];
  for (let i = 1; i < grid.length; i++) {
    if (k <= grid[i].capacity) { const a = grid[i - 1], b = grid[i]; return a[key] + ((k - a.capacity) / (b.capacity - a.capacity)) * (b[key] - a[key]); }
  }
  return last[key];
}

/** Inverse standard normal CDF, Acklam's rational approximation. */
export function normInv(p) {
  const a = [-3.969683028665376e+01, 2.209460984245205e+02, -2.759285104469687e+02, 1.383577518672690e+02, -3.066479806614716e+01, 2.506628277459239e+00];
  const b = [-5.447609879822406e+01, 1.615858368580409e+02, -1.556989798598866e+02, 6.680131188771972e+01, -1.328068155288572e+01];
  const c = [-7.784894002430293e-03, -3.223964580411365e-01, -2.400758277161838e+00, -2.549732539343734e+00, 4.374664141464968e+00, 2.938163982698783e+00];
  const d = [7.784695709041462e-03, 3.224671290700398e-01, 2.445134137142996e+00, 3.754408661907416e+00];
  const lo = 0.02425, hi = 1 - lo;
  let q, r;
  if (p < lo) { q = Math.sqrt(-2 * Math.log(p)); return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
  if (p > hi) { q = Math.sqrt(-2 * Math.log(1 - p)); return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
  q = p - 0.5; r = q * q;
  return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
}

/** Reviews per arm for a two-sided two-proportion z-test. */
export function reviewsPerArm(p1, p2, alpha, power) {
  if (!(p1 > 0 && p1 < 1 && p2 > 0 && p2 < 1) || p1 === p2) return NaN;
  const pb = (p1 + p2) / 2, za = normInv(1 - alpha / 2), zb = normInv(power);
  return Math.pow((za * Math.sqrt(2 * pb * (1 - pb)) + zb * Math.sqrt(p1 * (1 - p1) + p2 * (1 - p2))) / (p1 - p2), 2);
}
