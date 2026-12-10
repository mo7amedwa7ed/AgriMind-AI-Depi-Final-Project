import { Link } from "react-router-dom";
import { ArrowRight, BarChart3, Droplets, Sprout, Wheat } from "lucide-react";
import { PREDICTORS } from "../config/forms";
import useInsightsData from "../hooks/useInsightsData";
import { topPairs, prettify } from "../utils/stats";
import { Card, EmptyState, Spinner } from "../components/UI";
import ScatterCard from "../components/ScatterCard";

const ICONS = { crop: Sprout, irrigation: Droplets, yield: Wheat };

export default function Dashboard() {
  const { status, rows, columns, error } = useInsightsData();
  const pairs = status === "ready" ? topPairs(rows, columns, 3) : [];

  return (
    <>
      <section className="hero">
        <h1>Smarter decisions for every field</h1>
        <p>AgriMind AI turns soil and weather conditions into crop, irrigation and yield predictions you can act on.</p>
      </section>

      <div className="grid-3">
        {Object.values(PREDICTORS).map((p) => {
          const Icon = ICONS[p.id];
          return (
            <Card key={p.id} className="predict-card">
              <span className="icon-chip"><Icon size={22} aria-hidden="true" /></span>
              <h2>{p.title}</h2>
              <p>{p.short}</p>
              <Link to={p.path} className="btn btn-outline">Open {p.title.split(" ")[0].toLowerCase()} tool <ArrowRight size={16} aria-hidden="true" /></Link>
            </Card>
          );
        })}
      </div>

      <div className="two-col dash-lower">
        <Card>
          <h2 className="section-title">Agricultural insights</h2>
          {status === "loading" && <Spinner label="Loading data" />}
          {status === "ready" && (
            <>
              <p className="muted">Strongest relationships found in your connected data:</p>
              <ul className="pair-list">
                {pairs.map((p) => (
                  <li key={p.a + p.b}>
                    <span>{prettify(p.a)} and {prettify(p.b)}</span>
                    <strong className={p.r >= 0 ? "pos" : "neg"}>{p.r.toFixed(2)}</strong>
                  </li>
                ))}
              </ul>
              <Link to="/insights" className="text-link">See all relationships <ArrowRight size={14} aria-hidden="true" /></Link>
            </>
          )}
          {(status === "empty" || status === "error") && (
            <EmptyState title="No data connected">
              {status === "error" ? error : "Set VITE_INSIGHTS_ENDPOINT to show real relationships between your variables."}
            </EmptyState>
          )}
        </Card>

        <Card>
          <h2 className="section-title">Relationship chart</h2>
          {status === "ready" && pairs[0]
            ? <ScatterCard rows={rows} x={pairs[0].a} y={pairs[0].b} r={pairs[0].r} height={220} />
            : status === "loading" ? <Spinner label="Loading data" />
            : <EmptyState title="Nothing to chart yet">Charts appear once real data is connected.</EmptyState>}
        </Card>
      </div>

      <Card className="capabilities">
        <h2 className="section-title">What you can do here</h2>
        <ul>
          <li>Get a crop recommendation from soil nutrients and climate.</li>
          <li>Check irrigation needs from moisture and weather.</li>
          <li>Forecast yield from growing conditions.</li>
          <li><BarChart3 size={14} aria-hidden="true" /> Explore how your agricultural variables relate to each other.</li>
        </ul>
      </Card>
    </>
  );
}
