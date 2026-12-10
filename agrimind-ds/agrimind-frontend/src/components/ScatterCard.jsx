import { CartesianGrid, ResponsiveContainer, Scatter, ScatterChart, Tooltip, XAxis, YAxis } from "recharts";
import { prettify } from "../utils/stats";

export default function ScatterCard({ rows, x, y, r, height = 240 }) {
  const data = rows
    .map((row) => ({ x: Number(row[x]), y: Number(row[y]) }))
    .filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y))
    .slice(0, 1500);
  return (
    <div>
      <h3 className="chart-title">{prettify(x)} vs {prettify(y)}</h3>
      <p className="chart-sub">Correlation r = {r.toFixed(2)} across {data.length} records</p>
      <div style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <ScatterChart margin={{ top: 8, right: 12, bottom: 18, left: 0 }}>
            <CartesianGrid stroke="#e5e7eb" />
            <XAxis type="number" dataKey="x" name={prettify(x)} tick={{ fontSize: 12 }} label={{ value: prettify(x), position: "insideBottom", offset: -10, fontSize: 12 }} />
            <YAxis type="number" dataKey="y" name={prettify(y)} tick={{ fontSize: 12 }} width={48} />
            <Tooltip cursor={{ strokeDasharray: "3 3" }} />
            <Scatter data={data} fill="#059669" fillOpacity={0.6} />
          </ScatterChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
