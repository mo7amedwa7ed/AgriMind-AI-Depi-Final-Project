import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { readResult } from "../config/forms";

export default function ResultPanel({ config, data }) {
  const [showRaw, setShowRaw] = useState(false);
  const { value, unit } = readResult(config, data);
  const display = typeof value === "boolean" ? (value ? "Yes" : "No") : value;

  return (
    <div className="result" aria-live="polite">
      <div className="result-head"><CheckCircle2 size={18} aria-hidden="true" />{config.resultLabel}</div>
      {display !== null ? (
        <>
          <p className="result-value">{String(display)}{unit ? <span className="result-unit"> {unit}</span> : null}</p>
          <p className="result-note">{config.explain(String(display))}</p>
        </>
      ) : (
        <p className="result-note">
          The server answered, but the response did not contain a field listed in <code>resultKeys</code> in
          <code> src/config/forms.js</code>. The raw response is shown below.
        </p>
      )}
      <button className="link-btn" onClick={() => setShowRaw(!showRaw)}>{showRaw ? "Hide" : "Show"} raw response</button>
      {showRaw && <pre>{JSON.stringify(data, null, 2)}</pre>}
    </div>
  );
}
