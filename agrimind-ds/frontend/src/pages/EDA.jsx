import { useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, ScatterChart, Scatter, CartesianGrid, Legend } from "recharts";
import { useApi } from "../api"; import { Async, Card, Table, Select, GREEN, tip } from "../ui";
const cell = v => v >= 0 ? `rgba(34,197,94,${Math.abs(v)})` : `rgba(239,68,68,${Math.abs(v)})`;
function Heat({ labels, matrix }) {
  return (<div className="overflow-x-auto"><div className="inline-grid gap-px text-[10px]" style={{ gridTemplateColumns: `80px repeat(${labels.length}, 48px)` }}>
    <div />{labels.map(l => <div key={l} className="text-brand-soft truncate text-center">{l}</div>)}
    {matrix.map((row, i) => [<div key={"l" + i} className="text-brand-soft truncate pr-1 self-center">{labels[i]}</div>,
      ...row.map((v, j) => <div key={i + "-" + j} title={`${labels[i]} × ${labels[j]}: ${v}`} className="h-8 flex items-center justify-center" style={{ background: cell(v) }}>{v.toFixed(2)}</div>)])}</div></div>);
}
const Box = ({ b }) => <div className="grid grid-cols-5 gap-2 text-center text-sm">{Object.entries(b).map(([k, v]) => <div key={k} className="bg-bg rounded-lg p-2"><div className="text-brand-soft text-xs">{k}</div>{v}</div>)}</div>;
export default function EDA({ task }) {
  const o = useApi(`/${task}/eda`); const [f, setF] = useState(null); const [x, setX] = useState(null); const [y, setY] = useState(null);
  return (<Async s={o}>{d => { const F = f || d.features[0], X = x || d.features[0], Y = y || d.features[Math.min(1, d.features.length - 1)];
    return (<div className="grid gap-4"><Card title={`Descriptive statistics · ${d.rows} rows`}><Table rows={d.describe} /></Card>
      <Card title="Insights (computed from data)"><ul className="list-disc ml-5 space-y-1 text-sm">{d.insights.map((s, i) => <li key={i}>{s}</li>)}</ul></Card>
      <div className="grid lg:grid-cols-2 gap-4"><Dist task={task} feats={d.features} f={F} setF={setF} /><Card title="Outliers (IQR rule)"><Table rows={d.outliers} /></Card></div>
      <Card title="Correlation heatmap"><Heat labels={d.corr.labels} matrix={d.corr.matrix} /></Card>
      <Card title="Feature relationship"><div className="flex gap-3 mb-3"><Select label="X" value={X} onChange={setX} options={d.features} /><Select label="Y" value={Y} onChange={setY} options={d.features} /></div><Scat task={task} x={X} y={Y} /></Card></div>); }}</Async>);
}
function Dist({ task, feats, f, setF }) {
  const s = useApi(`/${task}/eda/distribution?feature=${encodeURIComponent(f)}`);
  return (<Card title="Distribution"><Select label="Feature" value={f} onChange={setF} options={feats} />
    <Async s={s}>{d => (<><div className="h-56 mt-3"><ResponsiveContainer><BarChart data={d.histogram}><XAxis dataKey="range" stroke="#86efac" fontSize={10} /><YAxis stroke="#86efac" fontSize={10} /><Tooltip {...tip} /><Bar dataKey="count" fill="#22c55e" /></BarChart></ResponsiveContainer></div><Box b={d.box} /></>)}</Async></Card>);
}
function Scat({ task, x, y }) {
  const s = useApi(`/${task}/eda/scatter?x=${encodeURIComponent(x)}&y=${encodeURIComponent(y)}`);
  return (<Async s={s}>{pts => { const groups = [...new Set(pts.map(p => p.group))];
    return (<div className="h-80"><ResponsiveContainer><ScatterChart><CartesianGrid stroke="#1f3a2a" /><XAxis dataKey={x} name={x} type="number" stroke="#86efac" fontSize={11} /><YAxis dataKey={y} name={y} type="number" stroke="#86efac" fontSize={11} /><Tooltip {...tip} cursor={{ strokeDasharray: "3 3" }} />
      {groups.length > 1 && <Legend />}{groups.map((g, i) => <Scatter key={g} name={g ?? "samples"} data={pts.filter(p => p.group === g)} fill={GREEN[i % 5]} fillOpacity={.7} />)}</ScatterChart></ResponsiveContainer></div>); }}</Async>);
}
