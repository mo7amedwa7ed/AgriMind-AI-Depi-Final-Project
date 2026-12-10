
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { buildPayload, getDefaultValues } from "../config/forms";

function validate(field, raw) {
  if (raw === "" || raw === undefined) return "This field is required.";

  if (field.type === "select") {
    return field.options?.includes(raw) ? "" : "Choose a valid option.";
  }

  const n = Number(raw);
  if (!Number.isFinite(n)) return "Enter a valid number.";
  if (field.min !== undefined && n < field.min) return `Must be at least ${field.min}.`;
  if (field.max !== undefined && n > field.max) return `Must be at most ${field.max}.`;
  return "";
}

export default function PredictionForm({ config, loading, onSubmit }) {
  const [values, setValues] = useState(() => getDefaultValues(config));
  const [touched, setTouched] = useState({});

  const errors = Object.fromEntries(
    config.fields.map((f) => [f.key, validate(f, values[f.key])])
  );

  const submit = (e) => {
    e.preventDefault();
    setTouched(Object.fromEntries(config.fields.map((f) => [f.key, true])));
    if (config.fields.some((f) => errors[f.key])) return;
    onSubmit(buildPayload(config, values));
  };

  const reset = () => {
    setValues(getDefaultValues(config));
    setTouched({});
  };

  return (
    <form onSubmit={submit} noValidate>
      <div className="form-grid">
        {config.fields.map((f) => {
          const err = touched[f.key] && errors[f.key];

          return (
            <div key={f.key} className="field">
              <label htmlFor={f.key}>
                {f.label}
                {f.unit ? <span className="unit"> ({f.unit})</span> : null}
              </label>

              {f.type === "select" ? (
                <select
                  id={f.key}
                  value={values[f.key] ?? ""}
                  aria-invalid={Boolean(err)}
                  aria-describedby={`${f.key}-msg`}
                  onChange={(e) =>
                    setValues({ ...values, [f.key]: e.target.value })
                  }
                  onBlur={() => setTouched({ ...touched, [f.key]: true })}
                >
                  <option value="">Choose an option</option>
                  {f.options.map((option) => (
                    <option key={option} value={option}>
                      {option === "__baseline__" ? "Use model baseline" : option}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  id={f.key}
                  type="number"
                  inputMode="decimal"
                  step={f.step ?? "any"}
                  min={f.min}
                  max={f.max}
                  value={values[f.key] ?? ""}
                  aria-invalid={Boolean(err)}
                  aria-describedby={`${f.key}-msg`}
                  onChange={(e) =>
                    setValues({ ...values, [f.key]: e.target.value })
                  }
                  onBlur={() => setTouched({ ...touched, [f.key]: true })}
                />
              )}

              <small
                id={`${f.key}-msg`}
                className={err ? "msg-error" : "msg-hint"}
              >
                {err || f.hint || (
                  f.min !== undefined ? `Range ${f.min} to ${f.max}` : ""
                )}
              </small>
            </div>
          );
        })}
      </div>

      <div className="form-actions">
        <button className="btn" type="submit" disabled={loading}>
          {loading ? (
            <>
              <Loader2 size={16} className="spin" aria-hidden="true" />
              Working...
            </>
          ) : config.submitLabel}
        </button>

        <button
          className="btn btn-outline"
          type="button"
          onClick={reset}
          disabled={loading}
        >
          Reset to Default
        </button>
      </div>
    </form>
  );
}
