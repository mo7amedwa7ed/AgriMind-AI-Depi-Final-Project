import { useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { api } from "../api"; import { Card, Table, Loader, ErrorBox, GREEN, tip } from "../ui";
export default function Compare({ task }) {
  const [tune, setTune] = useState(true); const [s, set] = useState({}); 
  const run = async () => { set({ loading: true }); try { set({ data: await api(`/${task}/compare`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ tune }) }) }); } catch (e) { set({ error: e.message }); } };
  const d = s.data;
  return (<div className="grid gap-4"><Card><div className="flex items-center gap-4 flex-wrap">
    <label className="text-sm flex items-center gap-2"><input type="checkbox" checked={tune} onChange={e => setTune(e.target.checked)} className="accent-green-500" />Hyperparameter tuning (nested CV, slower)</label>
    <button onClick={run} disabled={s.loading} className="bg-brand text-bg font-semibold px-4 py-2 rounded-lg disabled:opacity-50">Run comparison</button></div></Card>
    {s.loading && <Loader />}{s.error && <ErrorBox msg={s.error} />}
    {d && (<><Card title="Cross-validated results (5-fold)"><Table rows={d.rows} />
      <p className="mt-3 text-sm">Best by {d.kind === "clf" ? "Accuracy" : "R²"}: <b className="text-brand">{d.best}</b>{d.tune !== false && Object.keys(d.best_params).length > 0 && <> · params: <code className="text-brand-soft">{JSON.stringify(d.best_params)}</code></>}</p></Card>
      <Card title="Metric comparison"><div className="h-80"><ResponsiveContainer><BarChart data={d.rows}><XAxis dataKey="model" stroke="#86efac" fontSize={11} /><YAxis stroke="#86efac" fontSize={11} /><Tooltip {...tip} /><Legend />
        {d.metrics.map((m, i) => <Bar key={m} dataKey={m} fill={GREEN[i % 5]} />)}</BarChart></ResponsiveContainer></div>
        {d.kind === "reg" && <p className="text-xs text-brand-soft">MAE/RMSE are in target units; R² is unitless.</p>}</Card></>)}</div>);
}
