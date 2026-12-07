import React, { useMemo, useState } from "react";
import { ResponsiveContainer, BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ReferenceLine } from "recharts";
import { useData } from "../data.jsx";
import { Section, DataTable, ChartBox, Callout, PageBanner, Chip } from "./ui.jsx";
import { pct, num, COLORS, MODEL_COLORS } from "../utils.js";

const METRICS = ["ROC-AUC", "PR-AUC", "Accuracy", "Precision at 2% capacity", "Recall at 2% capacity"];

function curveAt(points, x) {
  const p = points;
  if (!p.length) return null;
  if (x <= p[0].x) return p[0].y;
  for (let i = 1; i < p.length; i++) if (x <= p[i].x) { const a = p[i - 1], b = p[i]; return b.x === a.x ? b.y : a.y + ((x - a.x) / (b.x - a.x)) * (b.y - a.y); }
  return p[p.length - 1].y;
}

export default function Models() {
  const { manifest, app, results, model, refresh, checkedAt, notice } = useData();
  const cmp = results.comparison, names = cmp.map((m) => m.model);
  const [pick, setPick] = useState(cmp.find((m) => m.is_champion).model);
  const sel = cmp.find((m) => m.model === pick);
  const grid = useMemo(() => Array.from({ length: 101 }, (_, i) => i / 100), []);
  const curveData = (kind) => grid.map((x) => { const row = { x }; names.forEach((nm) => { const pts = results.curves.filter((c) => c.model === nm && c.kind === kind).sort((a, b) => a.x - b.x); row[nm] = curveAt(pts, x); }); return row; });
  const roc = useMemo(() => curveData("roc"), [results]), pr = useMemo(() => curveData("pr"), [results]);
  const tmap = (nm, metric) => results.targets.find((t) => t.model === nm && t.metric === metric);
  const m = app.metrics, c2 = m.capacity_2;
  const cal = app.calibration.map((c, i) => ({ bin: i + 1, predicted: +(c.predicted * 100).toFixed(2), observed: +(c.observed * 100).toFixed(2) }));
  const imp = app.importance.slice(0, 10).map((r) => ({ name: r.label, drop: +r.pr_auc_drop.toFixed(4) })).reverse();
  const maxPr = Math.max(...cmp.map((x) => x.pr_auc));
  return (
    <>
      <PageBanner title="Model comparison" text="Six models are trained on the same time-ordered split and judged on the test days against targets set before modelling. Everything here is read from the latest data bundle." />
      <Section title="Leaderboard" subtitle="Thresholds are chosen on validation days. The best model is the learned model with the highest validation PR-AUC.">
        <DataTable
          columns={[
            { key: "model", label: "Model", render: (r) => <>{r.model} {r.is_champion ? <Chip ok>best</Chip> : null}</> },
            { key: "family", label: "Type" },
            { key: "roc_auc", label: "ROC-AUC", align: "right", render: (r) => r.roc_auc.toFixed(3) },
            { key: "pr_auc", label: "PR-AUC", align: "right", render: (r) => <><span>{r.pr_auc.toFixed(3)}</span><div className="bar"><i style={{ width: `${(100 * r.pr_auc) / maxPr}%` }} /></div></> },
            { key: "accuracy", label: "Accuracy", align: "right", render: (r) => pct(r.accuracy, 2) },
            { key: "precision", label: "Precision", align: "right", render: (r) => pct(r.precision) },
            { key: "recall", label: "Recall", align: "right", render: (r) => pct(r.recall) },
            { key: "f1", label: "F1", align: "right", render: (r) => r.f1.toFixed(3) },
            { key: "p2", label: "Precision at 2%", align: "right", render: (r) => pct(r.precision_at_2pct) },
            { key: "v2", label: "Value caught at 2%", align: "right", render: (r) => pct(r.value_capture_at_2pct) },
          ]}
          rows={cmp}
        />
        <p className="note">Predicting every payment as legitimate scores {pct(cmp[0].majority_accuracy, 2)} on accuracy, so accuracy alone does not separate good models from poor ones. Precision, recall and the area under the curves are the measures to read.</p>
      </Section>

      <Section title="Acceptance targets" subtitle="Targets were fixed before any model was fitted. A green mark means the target was met on the test days.">
        <DataTable
          columns={[{ key: "model", label: "Model" }, ...METRICS.map((mt) => ({ key: mt, label: `${mt}, target ${tmap(names[0], mt) ? tmap(names[0], mt).target : ""}`, align: "right", render: (r) => { const t = tmap(r.model, mt); return t ? <Chip ok={t.met}>{t.value.toFixed(3)}</Chip> : "n/a"; } }))]}
          rows={cmp}
        />
      </Section>

      <Section title="Curves and intervals" subtitle="Test days only. Intervals come from resampling whole days.">
        <div className="grid2">
          <ChartBox title="ROC curves" height={320}>
            <ResponsiveContainer><LineChart data={roc} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="x" type="number" domain={[0, 1]} label={{ value: "False-positive rate", position: "insideBottom", offset: -4 }} /><YAxis domain={[0, 1]} /><Tooltip formatter={(v) => (v === null ? "n/a" : v.toFixed(3))} /><Legend />
              <ReferenceLine segment={[{ x: 0, y: 0 }, { x: 1, y: 1 }]} stroke="#94A3B8" strokeDasharray="4 4" />
              {names.map((nm, i) => <Line key={nm} dataKey={nm} stroke={MODEL_COLORS[i]} dot={false} strokeWidth={nm === sel.model ? 3.5 : 1.8} />)}</LineChart></ResponsiveContainer>
          </ChartBox>
          <ChartBox title="Precision and recall curves" height={320}>
            <ResponsiveContainer><LineChart data={pr} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="x" type="number" domain={[0, 1]} label={{ value: "Recall", position: "insideBottom", offset: -4 }} /><YAxis domain={[0, 1]} /><Tooltip formatter={(v) => (v === null ? "n/a" : v.toFixed(3))} /><Legend />
              {names.map((nm, i) => <Line key={nm} dataKey={nm} stroke={MODEL_COLORS[i]} dot={false} strokeWidth={nm === sel.model ? 3.5 : 1.8} />)}</LineChart></ResponsiveContainer>
          </ChartBox>
        </div>
        <div className="panel controls"><label>Look closer at one model
          <select value={pick} onChange={(e) => setPick(e.target.value)}>{names.map((n) => <option key={n}>{n}</option>)}</select></label></div>
        <div className="two-col">
          <div>
            <h3>{sel.model}</h3>
            <p>It reaches a ROC-AUC of {sel.roc_auc.toFixed(3)}, with a 95% interval from {sel.roc_ci_low.toFixed(3)} to {sel.roc_ci_high.toFixed(3)}, and a PR-AUC of {sel.pr_auc.toFixed(3)}, with an interval from {sel.pr_ci_low.toFixed(3)} to {sel.pr_ci_high.toFixed(3)}. It was fitted on {num(sel.n_features)} input columns in {num(sel.fit_seconds)} seconds. At the chosen threshold of {sel.threshold.toFixed(3)} it has an accuracy of {pct(sel.accuracy, 2)}, a balanced accuracy of {pct(sel.balanced_accuracy)} and a specificity of {pct(sel.specificity, 2)}.</p>
          </div>
          <div>
            <div className="cm">
              <div className="tn">True negatives<b>{num(sel.tn)}</b>legitimate, cleared</div><div className="fp">False positives<b>{num(sel.fp)}</b>legitimate, flagged</div>
              <div className="fn">False negatives<b>{num(sel.fn)}</b>fraud, missed</div><div className="tp">True positives<b>{num(sel.tp)}</b>fraud, caught</div>
            </div>
            <p className="note">Counts for the test days at the validation-chosen threshold.</p>
          </div>
        </div>
      </Section>

      <Section title="The model behind the live scorer" subtitle="A separate, interpretable model that uses only fields a person can type, so it can run in the browser.">
        <p>It is a gradient boosting model on {app.features.length} fields, trained on {num(app.training.rows)} payments from days {app.training.period_days}. On the test days it reaches a ROC-AUC of {m.roc_auc.toFixed(3)}, a PR-AUC of {m.pr_auc.toFixed(3)} and a precision of {pct(c2.precision)} when the top 2% of each day is reviewed. It is weaker than the best model because it cannot use the masked fields, so it is a what-if tool and not the operational model.</p>
        <div className="grid2">
          <ChartBox title="Calibration on the test days, by decile of predicted risk" height={270} note="Points close together mean that predicted probabilities match the observed fraud rates.">
            <ResponsiveContainer><LineChart data={cal} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="bin" /><YAxis unit="%" /><Tooltip formatter={(v) => `${v}%`} /><Legend />
              <Line dataKey="predicted" name="Mean predicted" stroke={COLORS.blue} strokeWidth={2.5} /><Line dataKey="observed" name="Observed rate" stroke={COLORS.red} strokeWidth={2.5} /></LineChart></ResponsiveContainer>
          </ChartBox>
          <ChartBox title="What the live-scorer model relies on" height={270} note="Drop in validation PR-AUC when a field is shuffled.">
            <ResponsiveContainer><BarChart data={imp} layout="vertical" margin={{ top: 4, right: 20, left: 8, bottom: 4 }}><CartesianGrid strokeDasharray="3 3" /><XAxis type="number" /><YAxis type="category" dataKey="name" width={210} fontSize={11} /><Tooltip /><Bar dataKey="drop" fill={COLORS.violet} /></BarChart></ResponsiveContainer>
          </ChartBox>
        </div>
      </Section>

      <Section title="Data bundle and updates" subtitle="The site reads these files when it loads. Replacing them is enough to update every chart, table and score.">
        <p>The current bundle is version {manifest.version}, built on {manifest.generated_at.slice(0, 10)}. {notice ? `${notice} ` : ""}{checkedAt ? `The last check was at ${checkedAt.toLocaleTimeString()}.` : ""}</p>
        <div className="cta"><button className="btn primary" onClick={refresh}>Check for a newer version</button></div>
        <DataTable columns={[{ key: "f", label: "File" }, { key: "b", label: "Size", align: "right" }, { key: "h", label: "SHA-256, first 12 characters" }]} rows={Object.entries(manifest.files).map(([f, v]) => ({ f, b: `${num(v.bytes / 1024)} KB`, h: v.sha256.slice(0, 12) }))} />
        <pre>{`python app/scripts/refresh_app.py\ngit add app/public/data\ngit commit -m "Refresh app data"\ngit push`}</pre>
        <p className="note">To update without redeploying, host the data files elsewhere and set VITE_DATA_BASE to that folder.</p>
      </Section>
    </>
  );
}
