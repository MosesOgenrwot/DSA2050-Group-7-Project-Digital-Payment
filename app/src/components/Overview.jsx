import React from "react";
import { useData } from "../data.jsx";
import { Section, Stat, Callout, DataTable, Chip } from "./ui.jsx";
import { pct, num } from "../utils.js";
import stackImg from "../assets/img/cards-stack.svg";
import shieldImg from "../assets/img/shield.svg";

const ACTIONS = [
  "Give the highest priority and watch the false alerts, which are most frequent here.",
  "Prioritise when a device record exists and check the impact on customer groups.",
  "Use as a supporting flag and ask why the details are missing.",
  "Order by expected loss, not by amount alone.",
  "Use as a monitoring flag only, because the hour is a cycle position and not a clock time.",
];

export default function Overview({ go }) {
  const { results, model } = useData();
  const s = results.summary, champ = results.comparison.find((r) => r.is_champion);
  const patterns = results.patterns.slice(0, 5), first = results.patterns[5];
  const amountFirst = model.grid["Largest amount first"].find((r) => r.capacity === 0.02);
  const patternQueue = results.pattern_queues.find((q) => q.capacity === 0.02 && q.queue.startsWith("Pattern count"));
  const met = results.targets.filter((t) => t.model === champ.model && t.met).length, totalT = results.targets.filter((t) => t.model === champ.model).length;
  return (
    <>
      <div className="hero">
        <p className="eyebrow">DSA 2050 | Option 10 | Group 7</p>
        <h1>Which transaction patterns merit operational investigation?</h1>
        <p className="lead">A payments team can review only a small share of card transactions each day. We studied {num(s.transactions)} labelled payments over {s.days} days, trained six models to rank them, and tested which patterns to investigate, in what order and with how much review capacity. Every figure on this site is read from the latest trained models.</p>
        <div className="cta">
          <button className="btn primary" onClick={() => go("steps")}>Follow the project steps</button>
          <button className="btn" onClick={() => go("models")}>Compare the models</button>
          <button className="btn" onClick={() => go("scorer")}>Score a payment</button>
        </div>
      </div>

      <div className="stats">
        <Stat value={num(s.transactions)} label={`payments studied, of which ${pct(s.fraud_rate, 2)} were fraud`} />
        <Stat value={champ.roc_auc.toFixed(3)} label={`ROC-AUC of the best model, ${champ.model.toLowerCase()}`} tone="cyan" />
        <Stat value={pct(champ.precision_at_2pct)} label="of the top 2% of each day are fraud, against the 3.5% base rate" tone="accent" />
        <Stat value={`${met} of ${totalT}`} label="acceptance targets met by the best model" tone="good" />
      </div>

      <Section title="The short answer" subtitle={`Measured on the last test days, which no model saw during training.`}>
        <div className="imgrow">
          <img src={stackImg} alt="Illustration of two payment cards" style={{ width: 200 }} />
          <ul className="plain" style={{ flex: 1, minWidth: 260 }}>
            <li>Each day, review the payments that the best model ranks highest, and order them by expected loss when the aim is to protect money.</li>
            <li>Use the five patterns below to explain and route the alerts. All five still hold on the later days.</li>
            <li>A queue built from the patterns alone finds fraud {pct(patternQueue.precision)} of the time at 2% capacity, while the model finds it {pct(champ.precision_at_2pct)} of the time. The patterns explain and the model ranks.</li>
            <li>Largest amount first is a weak rule, with only {pct(amountFirst.precision)} of reviewed payments being fraud. A first-time card on its own is not a risk signal, with a fraud rate of {pct(first.fraud_rate_in_pattern)}.</li>
            <li>Product W and payments without a device record hold most of the fraud that the model misses, so they need their own review lane.</li>
          </ul>
        </div>
      </Section>

      <Section title="Five patterns that merit investigation" subtitle="Evidence from the test days. The fraud rate in the test period is the reference for the lift column.">
        <DataTable
          columns={[
            { key: "pattern", label: "Pattern" },
            { key: "rate", label: "Fraud rate and 95% interval", align: "right", render: (r) => `${pct(r.fraud_rate_in_pattern)} from ${pct(r.ci_low)} to ${pct(r.ci_high)}` },
            { key: "lift", label: "Lift", align: "right", render: (r) => `${r.lift.toFixed(1)} times` },
            { key: "cov", label: "Share of payments", align: "right", render: (r) => pct(r.share_of_transactions) },
            { key: "act", label: "What the team should do", render: (r) => ACTIONS[patterns.indexOf(r)] },
          ]}
          rows={patterns}
        />
        <Callout title="Read this with care." tone="warn">These patterns are associations in one dataset and do not show causes. The third pattern overlaps with the others, and hours 7 and 8 cover under 1% of payments. A randomised trial is the step that would test the policy.</Callout>
      </Section>

      <Section title="The six models at a glance" subtitle="All models were trained on days 1 to 105 and scored on the test days. Open the model comparison page for every metric.">
        <DataTable
          columns={[
            { key: "model", label: "Model", render: (r) => <>{r.model} {r.is_champion ? <Chip ok>best</Chip> : null}</> },
            { key: "roc_auc", label: "ROC-AUC", align: "right", render: (r) => r.roc_auc.toFixed(3) },
            { key: "pr_auc", label: "PR-AUC", align: "right", render: (r) => r.pr_auc.toFixed(3) },
            { key: "accuracy", label: "Accuracy", align: "right", render: (r) => pct(r.accuracy) },
            { key: "p2", label: "Precision at 2%", align: "right", render: (r) => pct(r.precision_at_2pct) },
          ]}
          rows={results.comparison}
        />
        <div className="imgrow"><img src={shieldImg} alt="Shield with a lock" /><p className="note" style={{ flex: 1 }}>Accuracy is shown because it is a familiar metric, but only {pct(s.fraud_rate, 1)} of payments are fraud, so a rule that calls every payment legitimate already scores {pct(champ.majority_accuracy)}. Precision, recall and the area under the curves say more about quality.</p></div>
      </Section>
    </>
  );
}
