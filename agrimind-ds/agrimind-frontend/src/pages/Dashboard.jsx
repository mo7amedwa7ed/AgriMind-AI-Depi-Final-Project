
import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BarChart3, Droplets, Sprout, Wheat } from "lucide-react";
import { PREDICTORS } from "../config/forms";
import useInsightsData from "../hooks/useInsightsData";
import { topPairsFromMatrix, prettify } from "../utils/stats";
import { Card, EmptyState, Spinner, ErrorBanner } from "../components/UI";
import ScatterCard from "../components/ScatterCard";

const ICONS = {
  crop: Sprout,
  irrigation: Droplets,
  yield: Wheat,
};

const TASK_LABELS = {
  crop: "Crop Recommendation",
  irrigation: "Irrigation Prediction",
  yield: "Yield Prediction",
};

export default function Dashboard() {
  const { status, data, error } = useInsightsData();

  const taskPairs = Object.entries(data).flatMap(([task, result]) =>
    topPairsFromMatrix(
      result?.corr?.labels || [],
      result?.corr?.matrix || [],
      3
    ).map((pair) => ({ ...pair, task }))
  );

  const strongestPair = [...taskPairs].sort(
    (a, b) => Math.abs(b.r) - Math.abs(a.r)
  )[0];

  const scatterTask = strongestPair?.task;
  const [scatterRows, setScatterRows] = React.useState([]);

  React.useEffect(() => {
    if (!strongestPair) return;

    let alive = true;

    import("../services/api").then(({ fetchScatter }) =>
      fetchScatter(scatterTask, strongestPair.x, strongestPair.y)
        .then((rows) => {
          if (alive) setScatterRows(rows);
        })
        .catch(() => {
          if (alive) setScatterRows([]);
        })
    );

    return () => {
      alive = false;
    };
  }, [scatterTask, strongestPair?.x, strongestPair?.y]);

  return (
    <>
      <section className="hero">
        <div>
          <span className="eyebrow">AGRICULTURAL INTELLIGENCE</span>
          <h1>Smarter decisions for better farming.</h1>
          <p>
            AI-powered tools to support crop selection, irrigation planning,
            and agricultural yield prediction.
          </p>
        </div>
      </section>

      <section className="predictor-section">
        <div className="section-heading">
          <div>
            <h2>AI Predictors</h2>
            <p>Choose an agricultural prediction tool.</p>
          </div>
        </div>

        <div className="grid-3">
          {Object.values(PREDICTORS).map((item) => {
            const Icon = ICONS[item.id] || BarChart3;

            return (
              <Link
                to={item.path}
                className="card predict-card"
                key={item.id}
              >
                <div className="icon-chip">
                  <Icon size={24} />
                </div>

                <h2>{item.title}</h2>
                <p>{item.description}</p>

                <span className="predict-card-action">
                  Explore predictor
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      <div className="two-col dash-lower">
        <Card>
          <h2>Agricultural insights</h2>

          {status === "loading" && (
            <Spinner label="Analyzing agricultural data..." />
          )}

          {status === "error" && <ErrorBanner message={error} />}

          {status === "ready" && (
            <>
              {Object.entries(data).map(([task, result]) => (
                <div className="insight-task" key={task}>
                  <h3>{TASK_LABELS[task] || task}</h3>
                  <p>{result.rows?.toLocaleString()} records analyzed</p>

                  {result.insights?.length ? (
                    <ul>
                      {result.insights.slice(0, 2).map((insight, index) => (
                        <li key={index}>{insight}</li>
                      ))}
                    </ul>
                  ) : (
                    <p>No notable issues detected by the analysis rules.</p>
                  )}
                </div>
              ))}

              <Link to="/insights" className="text-link">
                Explore all relationships <ArrowRight size={15} />
              </Link>
            </>
          )}
        </Card>

        <Card>
          <h2>Relationship chart</h2>

          {status === "loading" && (
            <Spinner label="Loading relationships..." />
          )}

          {status === "error" && (
            <EmptyState title="Chart unavailable">
              <p>Could not load agricultural analysis data.</p>
            </EmptyState>
          )}

          {status === "ready" && strongestPair && scatterRows.length > 0 && (
            <>
              <p>
                {TASK_LABELS[scatterTask]}: {prettify(strongestPair.x)} vs{" "}
                {prettify(strongestPair.y)}
              </p>

              <ScatterCard
                rows={scatterRows}
                x={strongestPair.x}
                y={strongestPair.y}
                r={strongestPair.r}
              />
            </>
          )}

          {status === "ready" && (!strongestPair || !scatterRows.length) && (
            <EmptyState title="No relationship chart available">
              <p>No suitable numeric relationship was found.</p>
            </EmptyState>
          )}
        </Card>
      </div>
    </>
  );
}
