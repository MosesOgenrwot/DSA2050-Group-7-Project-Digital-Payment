import React, { useMemo, useState } from "react";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ReferenceLine } from "recharts";
import { useData } from "../data.jsx";
import { Section, Stat, Callout, ChartBox, PageBanner } from "./ui.jsx";
import { interp, pct, num, money, COLORS } from "../utils.js";

const ORDER = ["Random review", "Largest amount first", "Segment-rate baseline", "Model, probability order", "Model, expected-loss order", "Model, expected-loss order (calibrated)", "App model, probability order", "App model, expected-loss order"];
const LINE = { "Random review": "#8EA0C8", "Largest amount first": COLORS.amber, "Segment-rate baseline": COLORS.blue, "Model, probability order": COLORS.red, "Model, expected-loss order": COLORS.lime,
  "Model, expected-loss order (calibrated)": COLORS.teal, "App model, probability order": "#C4B5FD", "App model, expected-loss order": COLORS.orange };

export default function Simulator() {
  const { model, app } = useData();
  const grids = useMemo(() => ({ ...model.grid, ...(app.grid || {}) }), [model, app]);
  const orderings = ORDER.filter((o) => grids[o]);
  const T = model.test, perDay = T.transactions / T.days, fraudPerDay = T.fraud_cases / T.days, valuePerDay = T.fraud_value / T.days;
  const [ordering, setOrdering] = useState("Model, expected-loss order");
  const [capPct, setCapPct] = useState(2);
  const [cost, setCost] = useState(5);
  const [compare, setCompare] = useState(true);
  const k = capPct / 100;
  const g = grids[ordering] || grids[orderings[0]];
  const precision = interp(g, k, "precision"), recall = interp(g, k, "recall"), vc = interp(g, k, "value_capture");
  const reviews = k * perDay, found = recall * fraudPerDay, value = vc * valuePerDay, net = value - cost * reviews;
  const curve = useMemo(() => grids[orderings[0]].map((row, i) => {
    const o = { capacity: +(row.capacity * 100).toFixed(2) };
    orderings.forEach((nm) => { const r = grids[nm][i]; o[nm] = r.fraud_value_caught / T.days - cost * r.alerts / T.days; });
    return o;
  }), [grids, cost]);
  const best = useMemo(() => { let b = null; curve.forEach((row) => { if (row[ordering] !== undefined && (b === null || row[ordering] > b.v)) b = { cap: row.capacity, v: row[ordering] }; }); return b; }, [curve, ordering]);
  const shown = compare ? orderings : [ordering];
  return (
    <>
      <PageBanner title="Review-queue simulator" text={`Pick an ordering rule, a daily review capacity and a cost per review. Results use the held-out test period (${T.days} days, ${num(T.transactions)} payments, ${num(T.fraud_cases)} fraud cases).`} />
      <Section title="Try the policy trade-offs" subtitle="The orderings come from the trained models, so retraining and refreshing the bundle updates every curve.">
        <div className="panel controls">
          <label>Ordering rule
            <select value={ordering} onChange={(e) => setOrdering(e.target.value)}>{orderings.map((o) => <option key={o}>{o}</option>)}</select>
          </label>
          <label>Daily review capacity: <strong>{capPct.toFixed(1)}%</strong> of payments which is about {num(k * perDay)} reviews a day
            <input type="range" min="0.5" max="30" step="0.1" value={capPct} onChange={(e) => setCapPct(+e.target.value)} aria-label="Daily review capacity in percent" />
          </label>
          <label>Cost per review: <strong>{cost.toFixed(1)}</strong>, in the same currency as the transaction amount
            <input type="range" min="0" max="30" step="0.5" value={cost} onChange={(e) => setCost(+e.target.value)} aria-label="Cost per review" />
          </label>
          <label className="check"><input type="checkbox" checked={compare} onChange={(e) => setCompare(e.target.checked)} /> Compare all orderings on the chart</label>
        </div>
        <div className="stats">
          <Stat value={pct(precision)} label="of reviewed items are fraud (precision)" tone="accent" />
          <Stat value={pct(recall)} label="of all fraud cases found (recall)" />
          <Stat value={pct(vc)} label="of fraud value caught" />
          <Stat value={money(net)} label="net value per day (value caught minus review cost)" tone={net >= 0 ? "good" : "bad"} />
        </div>
        <p className="note">Per day: about {num(reviews)} reviews, {num(found, 1)} fraud cases found, {money(value)} of fraud value caught. The best capacity on the grid for this ordering at this cost is <strong>{best ? `${best.cap}%` : "n/a"}</strong>, with a net value of {best ? money(best.v) : "n/a"} per day.</p>
        <ChartBox title="Net value per day versus review capacity" height={360} note="Lines join the grid points computed in the analysis; values between points are linear interpolations. Fraud value is the transaction amount, a proxy for loss.">
          <ResponsiveContainer>
            <LineChart data={curve} margin={{ top: 8, right: 16, left: 8, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="capacity" type="number" domain={[0, 30]} unit="%" label={{ value: "Daily review capacity", position: "insideBottom", offset: -4 }} />
              <YAxis tickFormatter={(v) => money(v)} width={70} />
              <Tooltip formatter={(v) => money(v)} labelFormatter={(l) => `Capacity ${l}%`} />
              <Legend />
              <ReferenceLine y={0} stroke="#1E1B4B" strokeOpacity={0.6} />
              <ReferenceLine x={capPct} stroke={COLORS.pink || COLORS.red} strokeDasharray="4 4" />
              {shown.map((nm) => <Line key={nm} type="monotone" dataKey={nm} stroke={LINE[nm]} strokeWidth={nm === ordering ? 3.5 : 1.8} dot={false} />)}
            </LineChart>
          </ResponsiveContainer>
        </ChartBox>
        <Callout title="How to use this.">Move the cost slider. When reviews are cheap the best staffing level is large, and when they are costly it shrinks to a few percent. The raw and calibrated expected-loss versions differ slightly, and the app model orderings use the smaller interpretable model, which is weaker than the reference model.</Callout>
      </Section>
    </>
  );
}
