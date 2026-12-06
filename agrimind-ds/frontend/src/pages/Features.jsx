import { useState, useEffect } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { useApi } from "../api"; import { Async, Card, Table, GREEN, tip } from "../ui";
export default function Features({ task }) {
  const [k, setK] = useState(3); const [kk, setKK] = useState(3);
  useEffect(() => { const t = setTimeout(() => setKK(k), 500); return () => clearTimeout(t); }, [k]);
  const s = useApi(`/${task}/features?k=${kk}`);
  return (<Async s={s}>{d => (<div className="grid gap-4">
    <Card title="Feature importance"><div className="h-72"><ResponsiveContainer><BarChart data={d.importance}><XAxis dataKey="feature" stroke="#86efac" fontSize={11} /><YAxis stroke="#86efac" fontSize={11} /><Tooltip {...tip} /><Legend />
      {["impurity", "permutation", "mutual_info"].map((m, i) => <Bar key={m} dataKey={m} fill={GREEN[i]} />)}</BarChart></ResponsiveContainer></div><Table rows={d.importance} /></Card>
    <Card title={`Before vs after (5-fold CV ${d.metric})`}>
      <label className="text-sm text-brand-soft">Top-k features: {k}<input type="range" min="1" max={d.importance.length} value={k} onChange={e => setK(+e.target.value)} className="w-full accent-green-500" /></label>
      <div className="h-56"><ResponsiveContainer><BarChart data={d.before_after}><XAxis dataKey="setup" stroke="#86efac" fontSize={11} /><YAxis stroke="#86efac" fontSize={11} domain={["auto", "auto"]} /><Tooltip {...tip} /><Bar dataKey="score" fill="#22c55e" /></BarChart></ResponsiveContainer></div>
      <Table rows={d.before_after} /><p className="text-xs text-brand-soft mt-2">Log1p applied to: {d.log_transformed.join(", ") || "none (no skewed non-negative features)"}. Selection (mutual information) runs inside CV, so no leakage.</p></Card></div>)}</Async>);
}
