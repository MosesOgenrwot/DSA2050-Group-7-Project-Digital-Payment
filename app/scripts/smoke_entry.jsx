import React from "react";
import { renderToString } from "react-dom/server";
import { DataContext } from "../src/data.jsx";
import Overview from "../src/components/Overview.jsx";
import Workflow from "../src/components/Workflow.jsx";
import DataView from "../src/components/DataView.jsx";
import Models from "../src/components/Models.jsx";
import LiveScorer from "../src/components/LiveScorer.jsx";
import Simulator from "../src/components/Simulator.jsx";
import Patterns from "../src/components/Patterns.jsx";
import Evidence from "../src/components/Evidence.jsx";
import TrialPlanner from "../src/components/TrialPlanner.jsx";
import About from "../src/components/About.jsx";
import results from "../public/data/results.json";
import model from "../public/data/model_outputs.json";
import app from "../public/data/app_model.json";
import preview from "../public/data/preview.json";
import manifest from "../public/data/manifest.json";
import { predictProba } from "../src/lib/gbm.js";

export function renderAll() {
  const bundle = { manifest, results, model, app, preview, refresh: () => {}, checkedAt: new Date(), notice: null };
  const pages = { Overview, Workflow, DataView, Models, LiveScorer, Simulator, Patterns, Evidence, TrialPlanner, About };
  const out = {};
  for (const [k, C] of Object.entries(pages)) {
    try { out[k] = renderToString(<DataContext.Provider value={bundle}><C go={() => {}} /></DataContext.Provider>); } catch (e) { out[k] = `ERROR: ${e.stack}`; }
  }
  return out;
}
export function parity() {
  let worst = 0;
  for (const c of app.parity) worst = Math.max(worst, Math.abs(predictProba(app, c.x) - c.p));
  return { cases: app.parity.length, maxDiff: worst };
}
