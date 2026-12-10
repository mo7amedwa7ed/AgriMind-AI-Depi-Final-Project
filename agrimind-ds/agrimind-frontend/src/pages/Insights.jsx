import useInsightsData from "../hooks/useInsightsData";
import { correlationMatrix, topPairs } from "../utils/stats";
import { Card, EmptyState, ErrorBanner, PageHeader, Spinner } from "../components/UI";
import CorrelationHeatmap from "../components/CorrelationHeatmap";
import ScatterCard from "../components/ScatterCard";

export default function Insights() {
  const { status, rows, columns, error } = useInsightsData();

  return (
    <>
      <PageHeader title="Relationships & Insights" description="See how rainfall, soil moisture, temperature and other measurements move together." />
      {status === "loading" && <Spinner label="Loading data" />}
      {status === "error" && <ErrorBanner message={error} />}
      {(status === "empty" || status === "error") && (
        <Card>
          <EmptyState title="No data to analyze">
            <p>Correlations are computed only from real records, never placeholders.</p>
            <p>Set <code>VITE_INSIGHTS_ENDPOINT</code> to an endpoint returning an array of objects with at least two numeric columns, for example <code>[{"{"}"rainfall": 120, "yield": 3.4{"}"}]</code>. See the README, section “Connecting insights data”.</p>
          </EmptyState>
        </Card>
      )}
      {status === "ready" && (() => {
        const cols = columns.slice(0, 12);
        const pairs = topPairs(rows, cols, 4);
        return (
          <div className="stack">
            <Card>
              <h2 className="section-title">Correlation heatmap</h2>
              <p className="muted">Pearson correlation across {rows.length} records. Green is positive, amber is negative.</p>
              <CorrelationHeatmap columns={cols} matrix={correlationMatrix(rows, cols)} />
            </Card>
            <div className="two-col">
              {pairs.map((p) => (
                <Card key={p.a + p.b}><ScatterCard rows={rows} x={p.a} y={p.b} r={p.r} /></Card>
              ))}
            </div>
          </div>
        );
      })()}
    </>
  );
}
