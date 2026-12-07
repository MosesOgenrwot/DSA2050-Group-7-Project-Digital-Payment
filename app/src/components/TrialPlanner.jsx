import React, { useState } from "react";
import { useData } from "../data.jsx";
import { Section, Stat, DataTable, Callout, PageBanner } from "./ui.jsx";
import { reviewsPerArm, pct, num } from "../utils.js";

export default function TrialPlanner() {
  const { results, model } = useData();
  const base = results.trial[0];
  const [control, setControl] = useState(+(base.control_precision * 100).toFixed(1));
  const [treat, setTreat] = useState(+(base.treatment_precision * 100 * 0.25 + base.control_precision * 100 * 0.75).toFixed(1));
  const [alpha, setAlpha] = useState(0.05);
  const [power, setPower] = useState(0.8);
  const [shift, setShift] = useState(25);
  const [icc, setIcc] = useState(0.02);
  const perDay = model.test.transactions / model.test.days;
  const [capPct, setCapPct] = useState(2);
  const n1 = reviewsPerArm(control / 100, treat / 100, alpha, power);
  const deff = 1 + (shift - 1) * icc;
  const n2 = n1 * deff;
  const dailyCap = Math.ceil((capPct / 100) * perDay);
  const days = Math.max(28, Math.ceil((2 * n2) / dailyCap));
  const ok = Number.isFinite(n1);
  return (
    <>
    <PageBanner title="Trial planner" text="Design a randomised analyst-shift trial of the model queue against the baseline queue." />
    <Section title="Randomised trial planner" subtitle="Design-only calculator for the proposed analyst-shift crossover trial: confirmed fraud found per 100 reviews, treatment (model queue) versus control (baseline queue). No live experiment is run.">
      <div className="two-col">
        <div className="panel controls">
          <label>Control precision (%): <strong>{control}</strong><input type="range" min="1" max="60" step="0.5" value={control} onChange={(e) => setControl(+e.target.value)} /></label>
          <label>Treatment precision (%): <strong>{treat}</strong><input type="range" min="1" max="90" step="0.5" value={treat} onChange={(e) => setTreat(+e.target.value)} /></label>
          <label>Significance level (alpha)
            <select value={alpha} onChange={(e) => setAlpha(+e.target.value)}>{[0.01, 0.05, 0.1].map((v) => <option key={v}>{v}</option>)}</select></label>
          <label>Power
            <select value={power} onChange={(e) => setPower(+e.target.value)}>{[0.7, 0.8, 0.9].map((v) => <option key={v}>{v}</option>)}</select></label>
          <label>Reviews per analyst shift, an assumption: <strong>{shift}</strong><input type="range" min="5" max="100" step="1" value={shift} onChange={(e) => setShift(+e.target.value)} /></label>
          <label>Correlation within a shift, an assumption: <strong>{icc}</strong><input type="range" min="0" max="0.2" step="0.005" value={icc} onChange={(e) => setIcc(+e.target.value)} /></label>
          <label>Daily review capacity (% of payments): <strong>{capPct}%</strong> which is about {num(dailyCap)} reviews a day<input type="range" min="0.5" max="20" step="0.5" value={capPct} onChange={(e) => setCapPct(+e.target.value)} /></label>
        </div>
        <div>
          {ok ? (
            <div className="stats two">
              <Stat value={num(Math.ceil(n1))} label="reviews per arm (individual randomisation)" />
              <Stat value={num(Math.ceil(n2))} label={`reviews per arm with design effect ${deff.toFixed(2)}`} tone="accent" />
              <Stat value={num(Math.ceil(n2 / shift))} label="analyst-shifts per arm" />
              <Stat value={`${num(days)} days`} label="recommended duration (minimum 28 days)" />
            </div>
          ) : <Callout title="Check inputs." tone="warn">Treatment and control precision must differ and lie between 0 and 100%.</Callout>}
          <Callout title="Why plan for shrinkage." tone="info">Test-period gains rarely survive deployment in full, so the analysis sizes the trial for 100%, 50% and 25% of the observed precision gain. The shift size and intra-shift correlation are assumptions to replace with pilot values.</Callout>
        </div>
      </div>
      <h3>Scenarios from the analysis</h3>
      <DataTable
        columns={[{ key: "scenario", label: "Scenario" }, { key: "treatment_precision", label: "Treatment precision", align: "right", render: (r) => pct(r.treatment_precision) },
          { key: "reviews_per_arm_with_design_effect", label: "Reviews per arm", align: "right", render: (r) => num(r.reviews_per_arm_with_design_effect) }, { key: "analyst_shifts_per_arm", label: "Analyst-shifts per arm", align: "right", render: (r) => num(r.analyst_shifts_per_arm) },
          { key: "recommended_duration_days", label: "Duration (days)", align: "right", render: (r) => num(r.recommended_duration_days) }]}
        rows={results.trial}
      />
      <Callout title="Safeguards." tone="info">Human review only, no automatic declines, allocation concealed from reviewers, subgroup false-positive guardrails, and a pre-registered stopping rule. Full protocol: docs/ab_test_protocol.md in the repository.</Callout>
    </Section>
    </>
  );
}
