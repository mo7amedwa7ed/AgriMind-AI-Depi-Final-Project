export const GREEN = ["#22c55e", "#86efac", "#16a34a", "#4ade80", "#bbf7d0"];
export const Card = ({ title, children, className = "" }) => (
  <section className={`bg-panel border border-line rounded-xl p-4 ${className}`}>
    {title && <h3 className="text-brand font-semibold mb-3">{title}</h3>}{children}</section>);
export const Loader = () => <div className="text-brand-soft animate-pulse p-6">Loading…</div>;
export const ErrorBox = ({ msg }) => <div className="border border-red-500/50 bg-red-950/40 text-red-300 rounded-xl p-4">⚠ {msg}</div>;
export const Async = ({ s, children }) => s.loading ? <Loader /> : s.error ? <ErrorBox msg={s.error} /> : children(s.data);
const fmt = v => typeof v === "number" ? (Number.isInteger(v) ? v : Math.abs(v) < 1e-3 && v !== 0 ? v.toExponential(2) : +v.toPrecision(4)) : typeof v === "boolean" ? (v ? "✓" : "–") : v ?? "";
export const Table = ({ rows }) => !rows?.length ? null : (
  <div className="overflow-x-auto"><table className="w-full text-sm">
    <thead><tr>{Object.keys(rows[0]).map(k => <th key={k} className="text-left text-brand-soft font-medium px-2 py-1 whitespace-nowrap">{k}</th>)}</tr></thead>
    <tbody>{rows.map((r, i) => <tr key={i} className="border-t border-line">{Object.values(r).map((v, j) => <td key={j} className="px-2 py-1 whitespace-nowrap">{fmt(v)}</td>)}</tr>)}</tbody></table></div>);
export const Select = ({ value, onChange, options, label }) => (
  <label className="text-sm text-brand-soft flex flex-col gap-1">{label}
    <select value={value} onChange={e => onChange(e.target.value)} className="bg-bg border border-line rounded-lg px-2 py-1.5 text-green-50">
      {options.map(o => <option key={o}>{o}</option>)}</select></label>);
export const tip = { contentStyle: { background: "#0b1410", border: "1px solid #1f3a2a", borderRadius: 8 }, labelStyle: { color: "#86efac" } };
