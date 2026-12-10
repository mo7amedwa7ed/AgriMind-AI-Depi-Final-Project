import { useEffect, useState } from "react";
import { fetchInsightsData } from "../services/api";
import { toRows, numericColumns } from "../utils/stats";

/** Loads real tabular data once. Status: loading | ready | empty | error. */
export default function useInsightsData() {
  const [state, setState] = useState({ status: "loading", rows: [], columns: [], error: "" });

  useEffect(() => {
    let alive = true;
    fetchInsightsData()
      .then((payload) => {
        if (!alive) return;
        const rows = toRows(payload);
        const columns = numericColumns(rows);
        setState(rows.length && columns.length >= 2
          ? { status: "ready", rows, columns, error: "" }
          : { status: "empty", rows: [], columns: [], error: "" });
      })
      .catch((e) => alive && setState({ status: "error", rows: [], columns: [], error: e.message }));
    return () => { alive = false; };
  }, []);

  return state;
}
