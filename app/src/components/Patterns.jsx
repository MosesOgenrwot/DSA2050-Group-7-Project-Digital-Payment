import React from "react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ErrorBar, ReferenceLine, Cell } from "recharts";
import { useData } from "../data.jsx";
import { Section, Callout, DataTable, ChartBox, PageBanner } from "./ui.jsx";
import { pct, COLORS } from "../utils.js";

export default function Patterns() {
  const { results } = useData();
  const p = results.patterns.slice(0, 5);
  const orr = results.pattern_or;
  const rate = p.map((r) => ({ name: r.pattern.split(" ")[0], full: r.pattern, rate: +(r.fraud_rate_in_pattern * 100).toFixed(2), err: [+((r.fraud_rate_in_pattern - r.ci_low) * 100).toFixed(2), +((r.ci_high - r.fraud_rate_in_pattern) * 100).toFixed(2)] }));
  const cover = p.map((r) => ({ name: r.pattern.split(" ")[0], "Share of payments": +(r.share_of_transactions * 100).toFixed(1), "Share of fraud cases": +(r.share_of_all_fraud * 100).toFixed(1), "Share of fraud value": +(r.share_of_fraud_value * 100).toFixed(1) }));
  const counts = results.pattern_counts.map((r) => ({ name: r.n_patterns, rate: +(r.fraud_rate * 100).toFixed(2) }));
  const queues = results.pattern_queues.filter((q) => q.capacity === 0.02).map((q) => ({ name: q.queue.split(" (")[0], precision: +(q.precision * 100).toFixed(1) }));
  const avg = p[0].fraud_rate_overall * 100;
  const alt = results.patterns[5];
  return (
    <>
      <PageBanner title="The five investigation patterns" text="Defined on the training period and validated on later days; coverage, independence and a comparison with the model." />
      <Section title="Validation results" subtitle="Defined on the training period, validated on later days the patterns were not chosen from (notebook 05).">
        <DataTable
          columns={[
            { key: "pattern", label: "Pattern" },
            { key: "share", label: "Share of payments", align: "right", render: (r) => pct(r.share_of_transactions) },
            { key: "rate", label: "Test-day fraud rate and 95% interval", align: "right", render: (r) => `${pct(r.fraud_rate_in_pattern)} from ${pct(r.ci_low)} to ${pct(r.ci_high)}` },
            { key: "lift", label: "Lift", align: "right", render: (r) => `${r.lift.toFixed(1)} times` },
            { key: "fc", label: "Share of fraud cases", align: "right", render: (r) => pct(r.share_of_all_fraud) },
            { key: "fv", label: "Share of fraud value", align: "right", render: (r) => pct(r.share_of_fraud_value) },
            { key: "or", label: "Adjusted odds ratio and 95% interval", align: "right", render: (r) => { const o = orr[p.indexOf(r)]; return `${o.adjusted_OR.toFixed(2)} from ${o.adj_ci_low.toFixed(2)} to ${o.adj_ci_high.toFixed(2)}`; } },
          ]}
          rows={p}
        />
        <p className="note">Adjusted odds ratios come from a logistic model fitted on the training days, with intervals from resampling whole days. An interval that includes 1 means the pattern adds little once the others are known.</p>
        <div className="grid2">
          <ChartBox title="Fraud rate in each pattern on the test days, with 95% intervals and the test-period average as a dotted line" height={280}>
            <ResponsiveContainer>
              <BarChart data={rate} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" /><YAxis unit="%" /><Tooltip formatter={(v) => `${v}%`} />
                <ReferenceLine y={avg} stroke="#1E1B4B" strokeDasharray="3 3" />
                <Bar dataKey="rate" fill={COLORS.teal}><ErrorBar dataKey="err" direction="y" stroke="#1E1B4B" /></Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartBox>
          <ChartBox title="How much does each pattern cover?" height={280}>
            <ResponsiveContainer>
              <BarChart data={cover} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" /><YAxis unit="%" /><Tooltip formatter={(v) => `${v}%`} /><Legend />
                <Bar dataKey="Share of payments" fill={COLORS.sky} /><Bar dataKey="Share of fraud cases" fill={COLORS.teal} /><Bar dataKey="Share of fraud value" fill={COLORS.red} />
              </BarChart>
            </ResponsiveContainer>
          </ChartBox>
        </div>
        <Callout title="Why pattern 3 was redefined." tone="warn">An earlier exploratory label called it "no earlier card history". A first-time card that can be identified has a fraud rate of only {pct(alt.fraud_rate_in_pattern)} and a lift of {alt.lift.toFixed(1)} times. The risk sits in payments whose card or billing-address fields are missing, so the pattern was corrected and is used as a supporting flag.</Callout>
      </Section>
      <Section title="Patterns versus the model" subtitle="Patterns explain and route; the model orders the queue.">
        <div className="grid2">
          <ChartBox title="Fraud rate by number of patterns met (test period)" height={260}>
            <ResponsiveContainer>
              <BarChart data={counts} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" label={{ value: "Patterns met", position: "insideBottom", offset: -4 }} /><YAxis unit="%" /><Tooltip formatter={(v) => `${v}%`} />
                <Bar dataKey="rate" fill={COLORS.navy} />
              </BarChart>
            </ResponsiveContainer>
          </ChartBox>
          <ChartBox title="Precision at 2% daily capacity by queue (test period)" height={260}>
            <ResponsiveContainer>
              <BarChart data={queues} margin={{ top: 8, right: 16, left: 0, bottom: 28 }}>
                <CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" interval={0} angle={-12} textAnchor="end" height={60} fontSize={11} /><YAxis unit="%" /><Tooltip formatter={(v) => `${v}%`} />
                <Bar dataKey="precision">{queues.map((q, i) => <Cell key={i} fill={q.name.startsWith("Candidate") ? COLORS.red : q.name.startsWith("Pattern") ? COLORS.teal : COLORS.sky} />)}</Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartBox>
        </div>
      </Section>
    </>
  );
}
