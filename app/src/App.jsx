import React, { useCallback, useEffect, useState } from "react";
import { DataProvider, useData } from "./data.jsx";
import { Icon } from "./components/ui.jsx";
import Overview from "./components/Overview.jsx";
import Workflow from "./components/Workflow.jsx";
import DataView from "./components/DataView.jsx";
import Models from "./components/Models.jsx";
import LiveScorer from "./components/LiveScorer.jsx";
import Simulator from "./components/Simulator.jsx";
import Patterns from "./components/Patterns.jsx";
import Evidence from "./components/Evidence.jsx";
import TrialPlanner from "./components/TrialPlanner.jsx";
import About from "./components/About.jsx";

const GROUPS = [
  { title: "Project", pages: [
    { id: "overview", label: "Overview", icon: "home", View: Overview },
    { id: "steps", label: "Project steps", icon: "steps", View: Workflow },
    { id: "data", label: "Data before and after", icon: "data", View: DataView } ] },
  { title: "Models", pages: [
    { id: "models", label: "Model comparison", icon: "model", View: Models },
    { id: "scorer", label: "Live scorer", icon: "scorer", View: LiveScorer },
    { id: "simulator", label: "Queue simulator", icon: "sim", View: Simulator } ] },
  { title: "Findings", pages: [
    { id: "patterns", label: "Patterns", icon: "pattern", View: Patterns },
    { id: "evidence", label: "Evidence", icon: "evidence", View: Evidence } ] },
  { title: "Planning", pages: [
    { id: "trial", label: "Trial planner", icon: "trial", View: TrialPlanner },
    { id: "about", label: "About", icon: "about", View: About } ] },
];
const PAGES = GROUPS.flatMap((g) => g.pages);
const readHash = () => { const h = window.location.hash.replace("#", ""); return PAGES.some((p) => p.id === h) ? h : "overview"; };

function Shell() {
  const { manifest, refresh, notice } = useData();
  const [page, setPage] = useState(readHash());
  const go = useCallback((id) => { window.location.hash = id; setPage(id); window.scrollTo({ top: 0 }); }, []);
  useEffect(() => { const f = () => setPage(readHash()); window.addEventListener("hashchange", f); return () => window.removeEventListener("hashchange", f); }, []);
  const { View } = PAGES.find((p) => p.id === page);
  return (
    <div className="shell">
      <a className="skip" href="#main">Skip to content</a>
      <aside className="sidebar">
        <div className="brand"><span className="brand-mark" aria-hidden="true">G7</span><div><div className="brand-title">Review Queue Triage</div><div className="brand-sub">DSA 2050, Group 7, USIU-Africa</div></div></div>
        <nav aria-label="Main">
          {GROUPS.map((g) => (
            <div key={g.title}>
              <div className="group">{g.title}</div>
              {g.pages.map((p) => <button key={p.id} className={`nav ${page === p.id ? "active" : ""}`} aria-current={page === p.id ? "page" : undefined} onClick={() => go(p.id)}><Icon name={p.icon} />{p.label}</button>)}
            </div>
          ))}
        </nav>
        <div className="version">
          <div><span className="live" aria-hidden="true" />Data version <b>{manifest.version}</b></div>
          <div>Built {manifest.generated_at.slice(0, 10)}</div>
          <button onClick={refresh}>Check for updates</button>
        </div>
      </aside>
      <div>
        <main id="main" className="content">
          {notice && notice.startsWith("Updated") ? <div className="toast" role="status">{notice}</div> : null}
          <View go={go} />
          <footer>
            <p>This is a teaching project. The site holds aggregated results, exported model trees and a very small data excerpt, and it never holds the full dataset. The source data come from Vesta Corporation and the IEEE-CIS Fraud Detection competition on Kaggle. Findings describe associations and not causes. The artwork is original vector illustration.</p>
          </footer>
        </main>
      </div>
    </div>
  );
}
export default function App() { return <DataProvider><Shell /></DataProvider>; }
