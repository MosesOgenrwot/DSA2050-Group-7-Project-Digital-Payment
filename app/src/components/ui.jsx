import React from "react";

const ICONS = {
  home: "M3 11l9-8 9 8M5 10v10h14V10",
  steps: "M5 4h14M5 12h14M5 20h14M9 2v4M15 10v4M9 18v4",
  data: "M4 6c0-2 16-2 16 0s-16 2-16 0v12c0 2 16 2 16 0V6M4 12c0 2 16 2 16 0",
  model: "M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3zM12 12l8-4.5M12 12v9M12 12L4 7.5",
  scorer: "M4 18a8 8 0 1 1 16 0M12 18l4-6",
  sim: "M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0M14 4v4M8 10v4M16 16v4",
  pattern: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM15 15l5 5M20 15l-5 5",
  evidence: "M4 20V10M10 20V4M16 20v-8M22 20H2",
  trial: "M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3",
  about: "M12 8h.01M11 12h1v5h1M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z",
};
export function Icon({ name, size = 18 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={ICONS[name] || ICONS.about} /></svg>;
}

export function Section({ title, subtitle, children }) {
  return (
    <section className="card section">
      <h2>{title}</h2>
      {subtitle ? <p className="subtitle">{subtitle}</p> : null}
      {children}
    </section>
  );
}
export function Stat({ value, label, tone }) {
  return (
    <div className={`stat ${tone || ""}`}>
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
    </div>
  );
}
export function Callout({ title, tone = "info", children }) {
  return (
    <div className={`callout ${tone}`} role="note">
      {title ? <strong>{title} </strong> : null}
      {children}
    </div>
  );
}
export function DataTable({ columns, rows, caption, dense }) {
  return (
    <div className="table-wrap">
      <table className={dense ? "dense" : ""}>
        {caption ? <caption>{caption}</caption> : null}
        <thead><tr>{columns.map((c) => <th key={c.key} scope="col" className={c.align === "right" ? "r" : ""}>{c.label}</th>)}</tr></thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>{columns.map((c) => <td key={c.key} className={c.align === "right" ? "r" : ""}>{c.render ? c.render(r) : r[c.key]}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
export function ChartBox({ title, height = 300, children, note }) {
  return (
    <figure className="chart">
      <figcaption>{title}</figcaption>
      <div style={{ width: "100%", height }}>{children}</div>
      {note ? <p className="note">{note}</p> : null}
    </figure>
  );
}
export function PageBanner({ title, text }) {
  return (
    <div className="banner">
      <h1>{title}</h1>
      {text ? <p>{text}</p> : null}
    </div>
  );
}
export function Chip({ ok, children }) {
  return <span className={`chip ${ok ? "ok" : "no"}`}>{children}</span>;
}
