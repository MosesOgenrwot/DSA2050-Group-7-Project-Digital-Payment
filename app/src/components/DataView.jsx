import React, { useState } from "react";
import { useData } from "../data.jsx";
import { PageBanner, Section, DataTable, Stat, Callout } from "./ui.jsx";
import { pct, num } from "../utils.js";

const show = (v) => (v === null || v === undefined ? "missing" : typeof v === "number" ? (Number.isInteger(v) ? String(v) : String(Number(v.toFixed(3)))) : String(v));

export default function DataView() {
  const { preview, results } = useData();
  const ps = preview.summary, [view, setView] = useState("both");
  const cols = (rows) => (rows[0] ? Object.keys(rows[0]) : []).map((k) => ({ key: k, label: k, render: (r) => <span style={r[k] === null ? { color: "#94A3B8", fontStyle: "italic" } : {}}>{show(r[k])}</span> }));
  const none = preview.before.length === 0;
  return (
    <>
      <PageBanner title="Data before and after processing" text="A small excerpt shows how the same payments look as downloaded and after the cleaning and feature rules. The full tables are never published here." />
      <div className="stats">
        <Stat value={`${num(ps.rows_before)} to ${num(ps.rows_after)}`} label="rows before and after, because no rows are removed" tone="good" />
        <Stat value={`${ps.columns_before_transaction + ps.columns_before_identity} to ${ps.columns_after}`} label="columns before and after joining and preparing" />
        <Stat value={`${pct(ps.mean_missing_before)} to ${pct(ps.mean_missing_after)}`} label="average share of missing cells before and after" tone="cyan" />
      </div>
      <Section title="Example payments" subtitle={none ? "The excerpt is switched off for this build." : `${preview.rows_exported} payments chosen at random with a fixed seed, including some fraud cases. Only a few columns are shown.`}>
        {none ? <Callout title="Excerpt disabled." tone="warn">Run the refresh script without the rows option to show a small sample here.</Callout> : (
          <>
            <div className="cta" style={{ marginTop: 0 }}>
              {[["both", "Both tables"], ["before", "Before only"], ["after", "After only"]].map(([id, label]) => <button key={id} className={`btn ${view === id ? "primary" : ""}`} onClick={() => setView(id)}>{label}</button>)}
            </div>
            {view !== "after" ? <><h3>Before processing: the columns as downloaded</h3><DataTable dense columns={cols(preview.before)} rows={preview.before} /></> : null}
            {view !== "before" ? <><h3>After processing: the columns used for analysis</h3><DataTable dense columns={cols(preview.after)} rows={preview.after} /></> : null}
            <Callout title="About the excerpt." tone="warn">The values are masked by the data producer, and the excerpt is very small. The competition rules do not allow the dataset to be redistributed, so check with your instructor before keeping the excerpt on a public site. Setting the rows option to 0 in the refresh script removes it.</Callout>
          </>
        )}
      </Section>
      <Section title="What changed" subtitle="The rules are applied in code, in the same way to every period, and none of them reads the fraud label.">
        <DataTable columns={[{ key: "step", label: "Step" }, { key: "detail", label: "What happens" }]} rows={preview.steps} />
        <h3>Cleaning rules and the rows they touch</h3>
        <DataTable dense columns={[{ key: "rule", label: "Rule" }, { key: "description", label: "Description" }, { key: "rows_affected", label: "Rows affected", align: "right", render: (r) => num(r.rows_affected) }, { key: "rows_after", label: "Rows after", align: "right", render: (r) => num(r.rows_after) }]} rows={results.cleaning_log} />
      </Section>
      <Section title="Quality audit" subtitle="Each check records what was found and what was decided.">
        <DataTable dense columns={[{ key: "check", label: "Check" }, { key: "result", label: "Result" }, { key: "action", label: "Decision" }]} rows={results.quality} />
        <h3>Missing values by field group</h3>
        <DataTable columns={[{ key: "family", label: "Field group" }, { key: "columns", label: "Columns", align: "right" }, { key: "mean_missing", label: "Average missing", align: "right", render: (r) => pct(r.mean_missing) }, { key: "max_missing", label: "Highest missing", align: "right", render: (r) => pct(r.max_missing) }]} rows={results.missing_by_family} />
      </Section>
    </>
  );
}
