import React from "react";
import { useData } from "../data.jsx";
import { PageBanner, Chip } from "./ui.jsx";
import { pct, num } from "../utils.js";

function Step({ n, title, children, facts, go, to, label }) {
  return (
    <div className="step">
      <span className="num">{n}</span>
      <div className="card">
        <h3>{title}</h3>
        {children}
        {facts ? <div className="facts">{facts.map(([k, v]) => <span className="fact" key={k}>{k}: <b>{v}</b></span>)}</div> : null}
        {to ? <button className="btn" onClick={() => go(to)}>{label}</button> : null}
      </div>
    </div>
  );
}

export default function Workflow({ go }) {
  const { results, preview, model } = useData();
  const s = results.summary, ps = preview.summary, j = results.sql_join[0], champ = results.comparison.find((r) => r.is_champion);
  const q = (name) => results.quality.find((r) => r.check === name);
  const dup = q("Duplicate rows ignoring TransactionID"), m4 = q("Value set of M1-M9 match flags");
  const blocks = results.eda.blocks, dec = results.eda.amount, prod = results.eda.product;
  const lowest = dec[0], mid = dec.reduce((a, b) => (b.rate < a.rate ? b : a)), top = dec[dec.length - 1];
  const topProd = [...prod].sort((a, b) => b.rate - a.rate)[0];
  const samp = (design) => results.sampling.find((r) => r.design === design && r.target === "device huawei" && r.fraction === 0.01);
  const leakOk = results.leakage.filter((l) => l.satisfied).length;
  const roll = results.rolling.filter((r) => r.model === "Candidate"), rollB = results.rolling.filter((r) => r.model === "Baseline");
  const hold = results.patterns.slice(0, 5).filter((p) => p.ci_low > p.fraud_rate_overall).length;
  const trial = results.trial[results.trial.length - 1];
  const learned = results.comparison.filter((r) => r.model !== "Segment-rate baseline");
  return (
    <>
      <PageBanner title="Project steps" text="The project follows the data science lifecycle in the course brief. Each step below says what was done, in plain terms, and shows the numbers produced by the latest run." />
      <div className="steps">
        <Step n="1" title="Frame the decision" go={go} to="overview" label="See the answer">
          <p>The stakeholder is a payments operations team that can review only a small, fixed share of transactions each day. The decision is in what order the day's payments should be reviewed and how many can be reviewed. Success is measured by precision and fraud value caught at a fixed daily capacity, on days the models have not seen.</p>
        </Step>
        <Step n="2" title="Acquire the data" facts={[["Transactions", num(s.transactions)], ["Identity records", num(s.identity_rows)], ["Columns", `${s.columns_transaction} and ${s.columns_identity}`], ["Size", `${num(s.size_mb_transaction + s.size_mb_identity)} MB`]]}>
          <p>The data come from the IEEE-CIS Fraud Detection competition, released by Vesta Corporation. Two labelled training files are used. One holds the transactions and the other holds device and network details for some of them. The unlabelled test files are not used, because accuracy cannot be measured without labels. Each file is recorded with its size, row count and checksum so that any later difference can be traced.</p>
        </Step>
        <Step n="3" title="Join the tables with SQL" go={go} to="data" label="View the data" facts={[["Matched rows", num(j.inner_join_rows)], ["Transactions without identity", num(j.txn_without_identity)], ["Unmatched identity rows", num(j.orphan_identity_rows)]]}>
          <p>The two files are loaded into a SQLite database and joined on TransactionID with a left join, so every transaction is kept. Nine documented queries cover joins, grouping and filtering, and every join is checked by comparing row counts. Only {pct(s.identity_share)} of transactions have an identity record, and those are far more likely to be fraud.</p>
        </Step>
        <Step n="4" title="Check quality and clean" go={go} to="data" label="See before and after" facts={[["Rows before", num(ps.rows_before)], ["Rows after", num(ps.rows_after)], ["Duplicate rows kept", dup ? dup.result.split(" ")[0] : "n/a"], ["Missing cells before", pct(ps.mean_missing_before)], ["Missing cells after", pct(ps.mean_missing_after)]]}>
          <p>The audit covers missing values, duplicates, data types, outliers and join integrity. No rows are removed. Missing values are kept because they carry information, and amounts are transformed instead of trimmed. The type check found that field M4 uses the labels M0, M1 and M2 instead of true and false, so it is kept as a category. {results.cleaning_log.length} cleaning rules are logged with the rows each one affects, and none of them reads the fraud label.</p>
        </Step>
        <Step n="5" title="Explore the data" go={go} to="evidence" label="Open the evidence" facts={[["Fraud with identity", pct(s.fraud_rate_with_identity)], ["Fraud without identity", pct(s.fraud_rate_without_identity)], [`Days ${s.first_block_days}`, pct(s.first_block_rate, 2)], ["Later days", pct(s.later_blocks_rate, 2)]]}>
          <p>Three starting beliefs were tested and all three failed. Fraud does not rise steadily with amount, because the lowest decile has a rate of {pct(lowest.rate)}, the middle {pct(mid.rate)} and the highest {pct(top.rate)}. A missing identity record is informative. The fraud rate also changed over time, so the models are tested on later days only. Product {topProd.ProductCD} has the highest fraud rate at {pct(topProd.rate)}.</p>
        </Step>
        <Step n="6" title="Measure uncertainty and sample carefully" facts={[["Relative error at 1%, simple random", pct(samp("SRS").relative_rmse, 0)], ["Relative error at 1%, fraud enriched", pct(samp("Fraud-enriched").relative_rmse, 0)]]}>
          <p>Intervals come from the bootstrap. Because payments on the same day are related, whole days are resampled, which gives wider and more honest intervals. A sampling experiment shows that a plain 1% sample is unreliable for rare groups such as one device family, while a fraud-enriched sample with weights is far better.</p>
        </Step>
        <Step n="7" title="Build and compare models" go={go} to="models" label="Compare the models" facts={[["Models", String(results.comparison.length)], ["Training days", "1 to 105"], ["Leakage checks passed", `${leakOk} of ${results.leakage.length}`]]}>
          <p>Six models are trained on the same time-ordered split, with seven-day gaps between training, validation and test periods. They are a segment-rate baseline, logistic regression, a random forest, a neural network, gradient boosting and gradient boosting with history features. Thresholds and the best model are chosen on validation days only. No identifier or raw time field is used as a feature.</p>
        </Step>
        <Step n="8" title="Evaluate against targets" go={go} to="models" label="See the metrics" facts={[["Best model", champ.model], ["ROC-AUC", champ.roc_auc.toFixed(3)], ["PR-AUC", champ.pr_auc.toFixed(3)], ["Accuracy", pct(champ.accuracy)], ["Precision at 2%", pct(champ.precision_at_2pct)]]}>
          <p>Each model is scored on the test days against targets fixed before modelling. Because fraud is rare, the ranking measures, precision and recall matter more than accuracy. Of the {learned.length} learned models, the best on validation is {champ.model.toLowerCase()}.</p>
        </Step>
        <Step n="9" title="Test patterns, fairness and robustness" go={go} to="patterns" label="Open the patterns" facts={[["Patterns that hold", `${hold} of 5`], ["Rolling windows won", `${roll.filter((r, i) => r["precision@2%"] > rollB[i]["precision@2%"]).length} of ${roll.length}`]]}>
          <p>Five investigation patterns are checked on later days, for coverage and for independent value after adjusting for each other. A subgroup audit shows who carries the extra review burden. Rolling-origin windows, random-split comparisons and feature removal tests show how far the conclusions depend on the evaluation design.</p>
        </Step>
        <Step n="10" title="Plan a trial and monitoring" go={go} to="trial" label="Open the trial planner" facts={[["Reviews per arm", num(trial.reviews_per_arm_with_design_effect)], ["Analyst shifts per arm", num(trial.analyst_shifts_per_arm)]]}>
          <p>A randomised crossover trial by analyst shift would compare the model queue with the baseline queue, with human review only and guardrails on false alerts for each group. The planner turns the observed precision into the number of reviews and days needed. A monitoring plan tracks rolling precision, score drift and data coverage after any rollout.</p>
        </Step>
      </div>
    </>
  );
}
