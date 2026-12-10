
import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { readResult } from "../config/forms";

export default function ResultPanel({ config, data }) {
  const [showRaw, setShowRaw] = useState(false);

  const { value, unit } = readResult(config, data);
  const display =
    typeof value === "boolean" ? (value ? "Yes" : "No") : value;

  const hasYieldResults =
    data?.tons_per_hectare != null &&
    data?.tons_per_feddan != null;

  const formatYield = (value) =>
    Number(value).toFixed(2);

  return (
    <div className="result" aria-live="polite">
      <div className="result-head">
        <CheckCircle2 size={18} aria-hidden="true" />
        {config.resultLabel}
      </div>

      {hasYieldResults ? (
        <>
          <div className="yield-results">
            <div className="yield-item">
              <span className="result-unit">Tons / Hectare</span>
              <p className="result-value">
                {formatYield(data.tons_per_hectare)}
              </p>
            </div>

            <div className="yield-item">
              <span className="result-unit">Tons / Feddan</span>
              <p className="result-value">
                {formatYield(data.tons_per_feddan)}
              </p>
            </div>
          </div>

          <p className="result-note">
            Estimated crop production based on the provided field conditions.
          </p>
        </>
      ) : display !== null ? (
        <>
          <p className="result-value">
            {String(display)}
            {unit ? <span className="result-unit"> {unit}</span> : null}
          </p>
          <p className="result-note">
            {config.explain(String(display))}
          </p>
        </>
      ) : (
        <p className="result-note">
          The server answered, but the response did not contain a field listed in
          <code> resultKeys </code> in
          <code> src/config/forms.js</code>. The raw response is shown below.
        </p>
      )}

      <button
        className="link-btn"
        onClick={() => setShowRaw(!showRaw)}
      >
        {showRaw ? "Hide" : "Show"} raw response
      </button>

      {showRaw && <pre>{JSON.stringify(data, null, 2)}</pre>}
    </div>
  );
}
