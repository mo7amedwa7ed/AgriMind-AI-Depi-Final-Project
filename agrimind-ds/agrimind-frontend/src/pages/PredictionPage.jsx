import { useState } from "react";
import { PREDICTORS } from "../config/forms";
import { predict } from "../services/api";
import PredictionForm from "../components/PredictionForm";
import ResultPanel from "../components/ResultPanel";
import { Card, ErrorBanner, PageHeader } from "../components/UI";

export default function PredictionPage({ name }) {
  const config = PREDICTORS[name];
  const [state, setState] = useState({ loading: false, error: "", data: undefined });

  const run = async (payload) => {
    setState({ loading: true, error: "", data: undefined });
    try {
      const data = await predict(name, payload);
      setState({ loading: false, error: "", data });
    } catch (e) {
      setState({ loading: false, error: e.message, data: undefined });
    }
  };

  return (
    <>
      <PageHeader title={config.title} description={config.short} />
      <div className="two-col">
        <Card><PredictionForm key={name} config={config} loading={state.loading} onSubmit={run} /></Card>
        <div className="stack">
          {state.error && <ErrorBanner message={state.error} />}
          {state.data !== undefined && <ResultPanel config={config} data={state.data} />}
          {!state.error && state.data === undefined && (
            <Card className="placeholder-card">
              <p>{state.loading ? "Running the model…" : "Fill in the form and your result will appear here."}</p>
            </Card>
          )}
        </div>
      </div>
    </>
  );
}
