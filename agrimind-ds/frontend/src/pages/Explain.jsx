import { useState, useEffect } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { useApi } from "../api";
import { Async, Card, Table, tip } from "../ui";
export default function Explain({ task }) {
  const g = useApi(`/${task}/explain/global`);
  const [i, setI] = useState(0);
  const [ii, setII] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setII(i), 400);
    return () => clearTimeout(t);
  }, [i]);
  return (
    <Async s={g}>
      {(gd) => (
        <div className="grid gap-4">
          <Card title={`Global feature influence (mean |SHAP|) · ${gd.method}`}>
            <div className="h-72">
              <ResponsiveContainer>
                <BarChart data={[...gd.importance].reverse()} layout="vertical">
                  <XAxis type="number" stroke="#86efac" fontSize={11} />
                  <YAxis
                    type="category"
                    dataKey="feature"
                    stroke="#86efac"
                    fontSize={11}
                    width={90}
                  />
                  <Tooltip {...tip} />
                  <Bar dataKey="value" fill="#22c55e" />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <p className="text-xs text-brand-soft">
              Computed on {gd.n_samples} sampled rows with the original trained
              model and its fitted preprocessing.
            </p>
          </Card>
          <Card title="Explain an individual prediction">
            <label className="text-sm text-brand-soft">
              Sample # (0–{gd.n_samples - 1})
              <input
                type="number"
                min="0"
                max={gd.n_samples - 1}
                value={i}
                onChange={(e) =>
                  setI(
                    Math.max(
                      0,
                      Math.min(gd.n_samples - 1, +e.target.value || 0),
                    ),
                  )
                }
                className="ml-2 w-24 bg-bg border border-line rounded-lg px-2 py-1 text-green-50"
              />
            </label>
            <Local task={task} i={ii} />
          </Card>
        </div>
      )}
    </Async>
  );
}
function Local({ task, i }) {
  const s = useApi(`/${task}/explain/local?index=${i}`);
  return (
    <Async s={s}>
      {(d) => (
        <>
          <p className="my-3">
            Prediction: <b className="text-brand">{d.prediction}</b>
          </p>
          <div className="h-72">
            <ResponsiveContainer>
              <BarChart
                data={d.contributions.map((c) => ({
                  ...c,
                  label: `${c.feature} = ${+c.feature_value.toFixed(2)}`,
                }))}
                layout="vertical"
              >
                <XAxis type="number" stroke="#86efac" fontSize={11} />
                <YAxis
                  type="category"
                  dataKey="label"
                  stroke="#86efac"
                  fontSize={11}
                  width={130}
                />
                <Tooltip {...tip} />
                <Bar dataKey="shap">
                  {d.contributions.map((c, j) => (
                    <Cell key={j} fill={c.shap >= 0 ? "#22c55e" : "#ef4444"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="text-xs text-brand-soft">
            Contributions use the model's transformed features (including its
            fitted categorical one-hot encoding). Green pushes the prediction up
            (for classifiers: toward the predicted class); red pushes it down.
          </p>
        </>
      )}
    </Async>
  );
}
