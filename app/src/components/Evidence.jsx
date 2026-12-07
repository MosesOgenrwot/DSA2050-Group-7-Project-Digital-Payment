import React, { useMemo, useState } from "react";
import { ResponsiveContainer, BarChart, Bar, LineChart, Line, ComposedChart, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ErrorBar, ReferenceLine, Cell } from "recharts";
import { useData } from "../data.jsx";
import { Section, DataTable, ChartBox, Callout, PageBanner } from "./ui.jsx";
import { pct, num, COLORS } from "../utils.js";

const bar = (rows, key) => rows.map((r) => ({ ...r, err: [(r.rate - r.lo) * 100, (r.hi - r.rate) * 100], pct: +(r.rate * 100).toFixed(2) }));

export default function Evidence() {
  const { results } = useData();
  const E = results.eda;
  const daily = useMemo(() => E.daily.map((d, i, a) => {
    const w = a.slice(Math.max(0, i - 3), i + 4); const k = w.reduce((s, x) => s + x.n_fraud, 0), n = w.reduce((s, x) => s + x.n_transactions, 0);
    return { day: d.day_index, rate: d.fraud_rate_pct, rolling: +(100 * k / n).toFixed(3) };
  }), []);
  const amount = bar(E.amount).map((r) => ({ ...r, name: `D${r.amt_decile + 1}` }));
  const hour = E.hour.map((r) => ({ hour: r.hour_of_cycle, pct: +(r.rate * 100).toFixed(2), n: r.n }));
  const product = bar(E.product);
  const roll = [...new Set(results.rolling.map((r) => r.origin_day))].map((o) => { const row = { origin: o }; results.rolling.filter((r) => r.origin_day === o).forEach((r) => { row[r.model] = +(r["precision@2%"] * 100).toFixed(1); }); return row; });
  const sens = results.sensitivity.map((s) => ({ name: s.variant.split(".")[0], full: s.variant, pr: +s.pr_auc.toFixed(3) }));
  const hist = results.history_models.map((s) => ({ name: s.variant.split(" ")[0], full: s.variant, pr: +s.pr_auc.toFixed(3) }));
  const [attr, setAttr] = useState("ProductCD");
  const attrs = [...new Set(results.subgroups.map((s) => s.attribute))];
  const subs = results.subgroups.filter((s) => s.attribute === attr);
  const overallFpr = (results.subgroups.reduce((s, r) => s + r.false_positive_rate * (1 - r.fraud_rate) * r.n, 0) / results.subgroups.reduce((s, r) => s + (1 - r.fraud_rate) * r.n, 0));
  return (
    <>
      <PageBanner title="Evidence" text="Exploration, time-ordered evaluation, robustness checks and the subgroup audit, all read from the latest data bundle." />
      <Section title="Exploration: what the data show" subtitle="Rates come with 95% bootstrap intervals. They describe associations and not causes.">
        <div className="grid2">
          <ChartBox title="Fraud rate by day (grey) and 7-day rolling rate (red)" height={260} note="The fraud rate is not stable over time: it is lower in the first 30 days.">
            <ResponsiveContainer><LineChart data={daily} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="day" /><YAxis unit="%" /><Tooltip /><Line dataKey="rate" stroke={COLORS.slate} dot={false} name="Daily" /><Line dataKey="rolling" stroke={COLORS.red} dot={false} strokeWidth={2} name="7-day rolling" /></LineChart></ResponsiveContainer>
          </ChartBox>
          <ChartBox title="Fraud rate by amount decile (95% CI)" height={260} note="U-shaped: both the smallest and largest amounts are riskier than the middle.">
            <ResponsiveContainer><BarChart data={amount} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" /><YAxis unit="%" /><Tooltip formatter={(v) => `${v}%`} /><Bar dataKey="pct" fill={COLORS.red}><ErrorBar dataKey="err" direction="y" stroke="#1E1B4B" /></Bar></BarChart></ResponsiveContainer>
          </ChartBox>
          <ChartBox title="Fraud rate by product code (95% CI)" height={260}>
            <ResponsiveContainer><BarChart data={product} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="ProductCD" /><YAxis unit="%" /><Tooltip formatter={(v) => `${v}%`} /><Bar dataKey="pct" fill={COLORS.blue}><ErrorBar dataKey="err" direction="y" stroke="#1E1B4B" /></Bar></BarChart></ResponsiveContainer>
          </ChartBox>
          <ChartBox title="Fraud rate by hour of the daily cycle" height={260} note="Hour is a position in the cycle relative to an undisclosed reference, not clock time.">
            <ResponsiveContainer><LineChart data={hour} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="hour" /><YAxis unit="%" /><Tooltip formatter={(v) => `${v}%`} /><Line dataKey="pct" stroke={COLORS.teal} strokeWidth={2} /></LineChart></ResponsiveContainer>
          </ChartBox>
        </div>
        <Callout title="Three starting assumptions were rejected.">Fraud does not rise steadily with amount. Payments with an identity record are far riskier, at {pct(results.summary.fraud_rate_with_identity, 2)} against {pct(results.summary.fraud_rate_without_identity, 2)}. The fraud rate also changed over time, from {pct(results.summary.first_block_rate, 2)} on days {results.summary.first_block_days} to {pct(results.summary.later_blocks_rate, 2)} afterwards.</Callout>
      </Section>

      <Section title="Evaluation and robustness" subtitle="Time-ordered split with 7-day gaps; five rolling-origin windows; sensitivity to the evaluation design and feature availability.">
        <div className="grid2">
          <ChartBox title="Rolling origin: precision at 2% capacity (five 28-day windows)" height={280}>
            <ResponsiveContainer><LineChart data={roll} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="origin" label={{ value: "Training origin (day)", position: "insideBottom", offset: -4 }} /><YAxis unit="%" /><Tooltip /><Legend />
              <Line dataKey="Candidate" stroke={COLORS.red} strokeWidth={2.5} /><Line dataKey="Baseline" stroke={COLORS.blue} strokeWidth={2} /><Line dataKey="Amount-first rule" stroke={COLORS.amber} strokeWidth={2} /></LineChart></ResponsiveContainer>
          </ChartBox>
          <ChartBox title="Sensitivity: PR-AUC by evaluation variant" height={280} note="A: time-ordered reference. B: random split (optimistic). C: no identity fields. D: card1 added. E: random split with card1. F: no C/D fields.">
            <ResponsiveContainer><BarChart data={sens} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" /><YAxis /><Tooltip formatter={(v, n, p) => [v, p.payload.full]} /><Bar dataKey="pr">{sens.map((s, i) => <Cell key={i} fill={i === 0 ? COLORS.red : i === 5 ? COLORS.orange : COLORS.sky} />)}</Bar></BarChart></ResponsiveContainer>
          </ChartBox>
          <ChartBox title="Do our own history features replace the masked C/D fields?" height={280} note="V0 reference; V1 without C/D; V2 without C/D plus history; V3 all plus history.">
            <ResponsiveContainer><BarChart data={hist} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" /><YAxis /><Tooltip formatter={(v, n, p) => [v, p.payload.full]} /><Bar dataKey="pr" fill={COLORS.teal} /></BarChart></ResponsiveContainer>
          </ChartBox>
        </div>
        <h3>Test-period split</h3>
        <DataTable columns={[{ key: "period", label: "Period" }, { key: "days", label: "Days" }, { key: "rows", label: "Rows", align: "right", render: (r) => num(r.rows) }, { key: "fraud_rate", label: "Fraud rate", align: "right", render: (r) => pct(r.fraud_rate, 2) }, { key: "purpose", label: "Purpose" }]} rows={results.split} />
      </Section>

      <Section title="Who bears the review burden?" subtitle={`Candidate model at 2% daily capacity on the test period. The illustrative guardrail flags any group whose false-positive rate is above twice the overall rate of ${pct(overallFpr, 2)}.`}>
        <div className="panel controls"><label>Attribute
          <select value={attr} onChange={(e) => setAttr(e.target.value)}>{attrs.map((a) => <option key={a}>{a}</option>)}</select></label></div>
        <DataTable
          columns={[
            { key: "group", label: "Group" }, { key: "n", label: "Payments", align: "right", render: (r) => num(r.n) },
            { key: "fraud_rate", label: "Fraud rate", align: "right", render: (r) => pct(r.fraud_rate) }, { key: "alert_rate", label: "Alert rate", align: "right", render: (r) => pct(r.alert_rate) },
            { key: "recall", label: "Recall", align: "right", render: (r) => pct(r.recall) }, { key: "precision", label: "Precision", align: "right", render: (r) => pct(r.precision) },
            { key: "fpr", label: "False-positive rate", align: "right", render: (r) => `${pct(r.false_positive_rate, 2)}${r.false_positive_rate > 2 * overallFpr ? "  above the guardrail" : ""}` },
          ]}
          rows={subs}
        />
        <h3>Where does the model miss fraud?</h3>
        <DataTable
          columns={[{ key: "attribute", label: "Attribute" }, { key: "group", label: "Group" }, { key: "fraud", label: "Fraud cases", align: "right", render: (r) => num(r.fraud) }, { key: "recall", label: "Recall", align: "right", render: (r) => pct(r.recall) }, { key: "share_of_missed_fraud", label: "Share of missed fraud", align: "right", render: (r) => pct(r.share_of_missed_fraud) }]}
          rows={results.missed}
        />
      </Section>

      <Section title="Data integrity checks" subtitle="SQL join validation (notebook 01).">
        <DataTable columns={[{ key: "check", label: "Check" }, { key: "value", label: "Value" }, { key: "status", label: "Status" }]} rows={results.join_validation} />
      </Section>
    </>
  );
}
