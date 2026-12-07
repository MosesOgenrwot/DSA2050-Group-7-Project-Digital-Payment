import React, { useMemo, useState } from "react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell, ReferenceLine } from "recharts";
import { useData } from "../data.jsx";
import { Section, Callout, ChartBox, PageBanner } from "./ui.jsx";
import { predictProba, percentileOf, thresholdAt } from "../lib/gbm.js";
import { pct, num, COLORS } from "../utils.js";

const GROUPS = [
  ["Payment", ["TransactionAmt", "ProductCD", "hour_of_cycle", "weekday_of_cycle", "amt_has_cents"]],
  ["Card and customer", ["card4", "card6", "p_email_family", "email_mismatch", "entity_missing", "hist_n_prior"]],
  ["Device", ["has_identity", "device_type", "device_family", "os_family", "browser_family"]],
];

function CardArt({ level, p, amount, product, hour }) {
  const pal = { high: ["#FF3D81", "#FF8A3D"], medium: ["#FBBF24", "#FF8A3D"], low: ["#34D399", "#22D3EE"] }[level];
  return (
    <svg className="card-art" viewBox="0 0 340 214" role="img" aria-label={`Illustrative card, ${level} risk`}>
      <defs>
        <linearGradient id="lsCard" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={pal[0]} /><stop offset="1" stopColor={pal[1]} /></linearGradient>
        <linearGradient id="lsShine" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset=".5" stopColor="#fff" stopOpacity=".3" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
      </defs>
      <rect width="340" height="214" rx="20" fill="url(#lsCard)" /><rect width="340" height="214" rx="20" fill="url(#lsShine)" opacity=".5" />
      <rect x=".75" y=".75" width="338.5" height="212.5" rx="19.5" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="1.5" />
      <circle cx="290" cy="40" r="60" fill="#fff" opacity=".09" /><circle cx="330" cy="150" r="90" fill="#fff" opacity=".07" />
      <rect x="28" y="40" width="52" height="40" rx="8" fill="#FFD76A" /><path d="M28 60h52M48 40v40M62 40v40" stroke="#B8860B" strokeWidth="1.4" fill="none" opacity=".7" />
      <g fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".85" transform="translate(100 50)"><path d="M0 -10a14 14 0 0 1 0 20" /><path d="M8 -16a24 24 0 0 1 0 32" /><path d="M16 -22a34 34 0 0 1 0 44" /></g>
      <text x="28" y="128" fontFamily="'Courier New',monospace" fontSize="22" fill="#fff" letterSpacing="3">•••• •••• •••• {String(Math.round(p * 10000)).padStart(4, "0").slice(-4)}</text>
      <text x="28" y="160" fontFamily="Arial,sans-serif" fontSize="13" fill="#fff" opacity=".9" letterSpacing="1.5">PRODUCT {product} | CYCLE HOUR {hour}</text>
      <text x="28" y="192" fontFamily="Arial,sans-serif" fontSize="20" fontWeight="700" fill="#fff">{amount}</text>
      <text x="312" y="192" textAnchor="end" fontFamily="Arial,sans-serif" fontSize="12" fill="#fff" opacity=".9" letterSpacing="2">{level.toUpperCase()} RISK</text>
    </svg>
  );
}

export default function LiveScorer() {
  const { app, model, results } = useData();
  const feats = app.features, byName = Object.fromEntries(feats.map((f) => [f.name, f]));
  const init = useMemo(() => Object.fromEntries(feats.map((f) => [f.name, f.default])), [app]);
  const [vals, setVals] = useState(init);
  const [capPct, setCapPct] = useState(2);
  const set = (name, v) => setVals((s) => ({ ...s, [name]: v }));
  const missingCode = (f) => { const o = f.options.find((x) => x.raw === "missing"); return o ? o.value : null; };

  const vector = (v) => feats.map((f) => {
    if (f.identity_only && !v.has_identity) return missingCode(f);
    const x = v[f.name];
    return x === "" || x === null || x === undefined || Number.isNaN(Number(x)) ? null : Number(x);
  });
  const x = vector(vals);
  const p = predictProba(app, x);
  const pctRank = percentileOf(app.score_percentiles, p);
  const k = capPct / 100;
  const thr = thresholdAt(app.capacity_thresholds, k);
  const flagged = p >= thr;
  const thr2 = thresholdAt(app.capacity_thresholds, 0.02), thr10 = thresholdAt(app.capacity_thresholds, 0.10);
  const level = p >= thr2 ? "high" : p >= thr10 ? "medium" : "low";
  const base = model.test.fraud_rate;

  const drivers = useMemo(() => feats.map((f, i) => {
    if (f.identity_only && !vals.has_identity) return null;
    const alt = x.slice(); alt[i] = f.default;
    const d = p - predictProba(app, alt);
    return Math.abs(d) < 1e-9 ? null : { name: f.label, delta: +(d * 100).toFixed(3) };
  }).filter(Boolean).sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta)).slice(0, 7), [vals, app]);

  const optRaw = (name) => { const f = byName[name]; const o = f.options.find((q) => q.value === Number(vals[name])); return o ? o.raw : "missing"; };
  const amt = Number(vals.TransactionAmt), { low, high } = model.amount_thresholds;
  const family = vals.has_identity ? optRaw("device_family") : "missing", dtype = vals.has_identity ? optRaw("device_type") : "missing";
  const flags = [
    optRaw("ProductCD") === "C",
    dtype === "mobile" || ["huawei", "other_android", "samsung"].includes(family),
    Number(vals.entity_missing) === 1,
    Number.isFinite(amt) && (amt <= low || amt >= high),
    Number(vals.hour_of_cycle) === 7 || Number(vals.hour_of_cycle) === 8,
  ];
  const NAMES = ["P1 Product C", "P2 Mobile or Android device", "P3 Card or billing address missing", "P4 Very low or very high amount", "P5 Hours 7-8 of cycle"];

  const control = (f) => {
    if (f.identity_only && !vals.has_identity) return null;
    if (f.kind === "categorical") return <label key={f.name}>{f.label}<select value={vals[f.name]} onChange={(e) => set(f.name, Number(e.target.value))}>{f.options.map((o) => <option key={o.value} value={o.value}>{o.label} with {num(o.n)} training payments</option>)}</select></label>;
    if (f.kind === "binary") return <label key={f.name} className="check"><input type="checkbox" checked={Number(vals[f.name]) === 1} onChange={(e) => set(f.name, e.target.checked ? 1 : 0)} /> {f.label}{f.help ? <span className="hint"> {f.help}</span> : null}</label>;
    if (f.kind === "slider") return <label key={f.name}>{f.label}: <strong>{vals[f.name]}</strong>{f.help ? <span className="hint">{f.help}</span> : null}<input type="range" min={f.min} max={f.max} step={f.step} value={vals[f.name]} onChange={(e) => set(f.name, Number(e.target.value))} aria-label={f.label} /></label>;
    return <label key={f.name}>{f.label}{f.help ? <span className="hint">{f.help}</span> : null}<input type="number" min={f.min} max={f.max} step={f.step} value={vals[f.name]} onChange={(e) => set(f.name, e.target.value === "" ? "" : Number(e.target.value))} /></label>;
  };
  const m = app.metrics, c2 = m.capacity_2;

  return (
    <>
      <PageBanner title="Live scorer" text="Describe a payment and a trained model scores it in your browser. You see the risk, how it ranks among the test payments, whether it would be flagged at your review capacity, and what drives the score." />
      <Section title="Score a payment" subtitle={`The model is ${app.name.toLowerCase()}. It was trained on ${num(app.training.rows)} payments from days ${app.training.period_days} and uses only the fields below. Device fields that are not filled in count as not recorded.`}>
        <div className="two-col">
          <div className="panel controls">
            {GROUPS.map(([title, names]) => (<div key={title}><h4>{title}</h4>{names.map((n) => control(byName[n]))}</div>))}
            <h4>Review capacity</h4>
            <label>Daily capacity: <strong>{capPct.toFixed(1)}%</strong> of payments<input type="range" min="0.5" max="30" step="0.5" value={capPct} onChange={(e) => setCapPct(+e.target.value)} aria-label="Daily review capacity" /></label>
            <button className="btn" onClick={() => setVals(init)}>Reset to typical payment</button>
          </div>
          <div className="scorer">
            <div className={`result ${level}`}>
              <CardArt level={level} p={p} amount={Number.isFinite(amt) ? amt.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "-"} product={optRaw("ProductCD")} hour={vals.hour_of_cycle} />
              <div className="result-title">{level} priority</div>
              <div className="result-big">{pct(p, 2)} model fraud probability</div>
              <p>The average in the test period is {pct(base, 2)}, so this is {(p / base).toFixed(1)} times the average. This payment scores higher than <strong>{pctRank.toFixed(0)}%</strong> of the test payments. At <strong>{capPct.toFixed(1)}%</strong> capacity the score threshold is {pct(thr, 2)}, so this payment <strong>{flagged ? "would be flagged for review" : "would not be flagged"}</strong>.</p>
            </div>
            <ChartBox title="What drives this score? The change in probability, in percentage points, when each field is set to the typical value" height={280} note="One-at-a-time what-if: positive bars raise the score relative to a typical payment. This is an approximation, not an exact attribution.">
              <ResponsiveContainer>
                <BarChart data={drivers} layout="vertical" margin={{ top: 4, right: 20, left: 8, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" /><XAxis type="number" /><YAxis type="category" dataKey="name" width={210} fontSize={11} /><Tooltip formatter={(v) => `${v} percentage points`} /><ReferenceLine x={0} stroke="#1E1B4B" />
                  <Bar dataKey="delta">{drivers.map((d, i) => <Cell key={i} fill={d.delta >= 0 ? COLORS.red : COLORS.blue} />)}</Bar>
                </BarChart>
              </ResponsiveContainer>
            </ChartBox>
            <ul className="pattern-list">{NAMES.map((n, i) => <li key={n} className={flags[i] ? "met" : ""}><span className="dot" aria-hidden="true" />{n}: {flags[i] ? "met" : "not met"}</li>)}</ul>
          </div>
        </div>
        <Callout title="How good is this model?" tone="warn">On the test days it reaches a PR-AUC of {m.pr_auc.toFixed(3)} and a precision of {pct(c2.precision)} at 2% capacity. The best model reaches a PR-AUC of {results.comparison.find((r) => r.is_champion).pr_auc.toFixed(3)} and a precision of {pct(results.comparison.find((r) => r.is_champion).precision_at_2pct)}, because it can use the masked fields that cannot be typed into a form. This scorer is an explainable what-if tool for exploring the findings. It must not be used for real fraud or customer decisions.</Callout>
      </Section>
    </>
  );
}
