
import { useState, useEffect } from "react";
import useInsightsData from "../hooks/useInsightsData";
import { fetchScatter } from "../services/api";
import { topPairsFromMatrix, prettify } from "../utils/stats";
import {
  Card,
  EmptyState,
  ErrorBanner,
  PageHeader,
  Spinner,
} from "../components/UI";
import CorrelationHeatmap from "../components/CorrelationHeatmap";
import ScatterCard from "../components/ScatterCard";

const TASKS = [
  { id: "crop", label: "Crop Recommendation" },
  { id: "irrigation", label: "Irrigation Prediction" },
  { id: "yield", label: "Yield Prediction" },
];

export default function Insights() {
  const { status, data, error } = useInsightsData();
  const [task, setTask] = useState("crop");
  const [scatterRows, setScatterRows] = useState([]);
  const [scatterLoading, setScatterLoading] = useState(false);

  const result = data[task];

  const pairs = topPairsFromMatrix(
    result?.corr?.labels || [],
    result?.corr?.matrix || [],
    5
  );

  const strongestPair = pairs[0];

  useEffect(() => {
    if (!strongestPair) {
      setScatterRows([]);
      return;
    }

    let alive = true;
    setScatterLoading(true);

    fetchScatter(task, strongestPair.x, strongestPair.y)
      .then((rows) => {
        if (alive) setScatterRows(rows);
      })
      .catch(() => {
        if (alive) setScatterRows([]);
      })
      .finally(() => {
        if (alive) setScatterLoading(false);
      });

    return () => {
      alive = false;
    };
  }, [task, strongestPair?.x, strongestPair?.y]);

  return (
    <>
      <PageHeader
        title="Relationships & Insights"
        description="Explore real relationships between agricultural variables across the three prediction tasks."
      />

      {status === "loading" && (
        <Spinner label="Loading agricultural analysis..." />
      )}

      {status === "error" && <ErrorBanner message={error} />}

      {status === "ready" && (
        <>
          <div className="task-selector">
            {TASKS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={task === item.id ? "active" : ""}
                onClick={() => setTask(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>

          {result && (
            <>
              <div className="insights-summary">
                <Card>
                  <span className="eyebrow">DATASET SIZE</span>
                  <h2>{result.rows?.toLocaleString() || "—"}</h2>
                  <p>Records analyzed</p>
                </Card>

                <Card>
                  <span className="eyebrow">FEATURES</span>
                  <h2>{result.features?.length || 0}</h2>
                  <p>Variables included in analysis</p>
                </Card>

                <Card>
                  <span className="eyebrow">RELATIONSHIPS</span>
                  <h2>{pairs.length}</h2>
                  <p>Strongest feature pairs identified</p>
                </Card>
              </div>

              <Card>
                <h2>Data-driven findings</h2>

                {result.insights?.length > 0 ? (
                  <ul className="insights-list">
                    {result.insights.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                ) : (
                  <EmptyState title="No notable findings">
                    <p>
                      The analysis rules did not identify notable patterns
                      in this dataset.
                    </p>
                  </EmptyState>
                )}
              </Card>

              <Card>
                <h2>Correlation heatmap</h2>
                <p>
                  Correlation values show how numeric variables move together.
                  Values closer to 1 or -1 indicate stronger linear relationships.
                </p>

                {result.corr?.labels?.length > 0 ? (
                  <CorrelationHeatmap
                    columns={result.corr.labels}
                    matrix={result.corr.matrix}
                  />
                ) : (
                  <EmptyState title="No correlation data available" />
                )}
              </Card>

              <Card>
                <h2>Strongest relationships</h2>

                {pairs.length > 0 ? (
                  <div className="relationship-list">
                    {pairs.map((pair, index) => (
                      <div className="relationship-item" key={index}>
                        <div>
                          <strong>
                            {prettify(pair.x)} × {prettify(pair.y)}
                          </strong>
                        </div>
                        <span>
                          Correlation: {pair.r.toFixed(3)}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <EmptyState title="No relationships found" />
                )}
              </Card>

              <Card>
                <h2>Relationship chart</h2>

                {scatterLoading && (
                  <Spinner label="Loading chart records..." />
                )}

                {!scatterLoading && strongestPair && scatterRows.length > 0 && (
                  <>
                    <p>
                      {prettify(strongestPair.x)} vs{" "}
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

                {!scatterLoading &&
                  (!strongestPair || scatterRows.length === 0) && (
                    <EmptyState title="No chart data available">
                      <p>There are no suitable records to display.</p>
                    </EmptyState>
                  )}
              </Card>
            </>
          )}
        </>
      )}
    </>
  );
}
