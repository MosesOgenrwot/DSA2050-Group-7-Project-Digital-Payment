import React from "react";
import { useData } from "../data.jsx";
import { Section, DataTable, Callout, PageBanner } from "./ui.jsx";
import { num, pct } from "../utils.js";

const TEAM = [
  { name: "Moses Ogenrwot", id: "673380", role: "Project lead. Framing, ethics, experiment design and recommendations." },
  { name: "Susan Wanjiru", id: "673011", role: "Analyst. Exploratory analysis, sampling and uncertainty." },
  { name: "Sylvia Kaguuku", id: "672060", role: "Data engineer. Acquisition, SQL and data quality." },
  { name: "Rachel Momita", id: "665601", role: "Modelling and evaluation lead. Reproducibility." },
];
const REPO = "https://github.com/MosesOgenrwot/DSA2050-Group-7-Project-Digital-Payment";

export default function About() {
  const { results } = useData();
  const s = results.summary, champ = results.comparison.find((r) => r.is_champion);
  const noHist = results.comparison.find((r) => r.model === "Gradient boosting"), full = results.sensitivity[0], noCD = results.sensitivity.find((x) => x.variant.startsWith("F"));
  return (
    <>
      <PageBanner title="About this project" text="DSA 2050 Data Science Methodology, School of Science and Technology, USIU-Africa." />
      <Section title="Purpose">
        <p>The project turns a real decision problem into a reproducible, evidence-based recommendation. A payments operations team can check only a small, fixed share of transactions each day, so the question is which patterns justify investigation and in what order the day's payments should be reviewed. The full report, notebooks, SQL, data dictionary and ethics notes are in the <a href={REPO} target="_blank" rel="noreferrer">GitHub repository</a>.</p>
        <DataTable columns={[{ key: "name", label: "Member" }, { key: "id", label: "Student ID" }, { key: "role", label: "Role" }]} rows={TEAM} />
      </Section>
      <Section title="Data and privacy">
        <p>The source is the IEEE-CIS Fraud Detection competition on Kaggle, released by Vesta Corporation. The two labelled training files hold {num(s.transactions)} transactions and {num(s.identity_rows)} identity records, and they were accessed on 16 November 2026. The competition rules do not allow the dataset to be redistributed, so this site contains aggregated results, exported model trees and a very small excerpt of masked rows. Every figure comes from running the repository code on the real data.</p>
      </Section>
      <Section title="Method in brief">
        <ul className="plain">
          <li>The two tables are joined in SQL with row-count checks, audited for quality and cleaned without removing any rows.</li>
          <li>Models are trained on days 1 to 105, tuned on days 113 to 141 and tested on days 149 to 182, with seven-day gaps. Intervals come from resampling whole days.</li>
          <li>Six models are compared. The best on validation is {champ.model.toLowerCase()}, with a test ROC-AUC of {champ.roc_auc.toFixed(3)} and a PR-AUC of {champ.pr_auc.toFixed(3)}.</li>
          <li>Five investigation patterns are checked on later days, together with a subgroup audit, sensitivity tests, a proposed randomised trial and a monitoring plan.</li>
        </ul>
      </Section>
      <Section title="Limitations">
        <Callout title="Please read." tone="warn">The findings are associations in one dataset and not causes. The models lean on masked fields whose availability at decision time cannot be verified. Removing them lowers the PR-AUC of gradient boosting from {full.pr_auc.toFixed(3)} to {noCD.pr_auc.toFixed(3)}. Loss is approximated by the transaction amount, review costs are assumed, and all results come from a single window of {s.days} days. This site is a teaching demonstration and must not be used for real fraud or customer decisions.</Callout>
      </Section>
    </>
  );
}
