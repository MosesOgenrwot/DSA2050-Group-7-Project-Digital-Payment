import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";

export const DataContext = createContext(null);
export const useData = () => useContext(DataContext);

const FILES = ["results.json", "model_outputs.json", "app_model.json", "preview.json"];

/**
 * Loads the model-derived data bundle at run time (manifest.json first, then the three data files, cache-busted by version).
 * Because nothing is compiled into the JavaScript, replacing the bundle (or pointing VITE_DATA_BASE at hosted files) updates
 * every chart, table, score and the live scorer without rebuilding the app. The bundle is re-checked on focus and every 10 minutes.
 */
export function DataProvider({ children }) {
  const [state, setState] = useState({ status: "loading", bundle: null, error: null, checkedAt: null, notice: null });
  const versionRef = useRef(null);

  const load = useCallback(async (manual) => {
    const env = (typeof import.meta !== "undefined" && import.meta.env) || {};
    const base = env.VITE_DATA_BASE || `${env.BASE_URL || "./"}data/`;
    try {
      const mres = await fetch(`${base}manifest.json?ts=${Date.now()}`, { cache: "no-store" });
      if (!mres.ok) throw new Error(`manifest.json: HTTP ${mres.status}`);
      const manifest = await mres.json();
      if (versionRef.current === manifest.version) {
        setState((s) => ({ ...s, checkedAt: new Date(), notice: manual ? "Already showing the latest results." : s.notice }));
        return;
      }
      const parts = await Promise.all(FILES.map(async (f) => { const r = await fetch(`${base}${f}?v=${manifest.version}`); if (!r.ok) throw new Error(`${f}: HTTP ${r.status}`); return r.json(); }));
      const first = versionRef.current === null;
      versionRef.current = manifest.version;
      setState({ status: "ready", bundle: { manifest, results: parts[0], model: parts[1], app: parts[2], preview: parts[3] }, error: null, checkedAt: new Date(), notice: first ? null : `Updated to version ${manifest.version}.` });
    } catch (e) {
      setState((s) => (s.bundle ? { ...s, notice: `Update check failed: ${e.message}` } : { status: "error", bundle: null, error: e.message, checkedAt: null, notice: null }));
    }
  }, []);

  useEffect(() => {
    load(false);
    const onFocus = () => load(false);
    window.addEventListener("focus", onFocus);
    const id = setInterval(() => load(false), 10 * 60 * 1000);
    return () => { window.removeEventListener("focus", onFocus); clearInterval(id); };
  }, [load]);

  if (state.status === "loading") return <div className="boot"><div className="spinner" aria-hidden="true" /><p>Loading the latest model results...</p></div>;
  if (state.status === "error") return <div className="boot"><p><strong>Could not load the data bundle.</strong></p><p className="note">{state.error}</p><button className="btn primary" onClick={() => load(true)}>Try again</button></div>;
  return <DataContext.Provider value={{ ...state.bundle, refresh: () => load(true), checkedAt: state.checkedAt, notice: state.notice }}>{children}</DataContext.Provider>;
}
