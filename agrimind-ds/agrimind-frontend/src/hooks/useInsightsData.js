
import { useEffect, useState } from "react";
import { fetchEDA } from "../services/api";

const TASKS = ["crop", "irrigation", "yield"];

export default function useInsightsData() {
  const [state, setState] = useState({
    status: "loading",
    data: {},
    error: "",
  });

  useEffect(() => {
    let alive = true;

    Promise.all(
      TASKS.map(async (task) => {
        const result = await fetchEDA(task);
        return [task, result];
      })
    )
      .then((results) => {
        if (!alive) return;

        const data = Object.fromEntries(results);

        setState({
          status: "ready",
          data,
          error: "",
        });
      })
      .catch((error) => {
        if (!alive) return;

        setState({
          status: "error",
          data: {},
          error: error.message,
        });
      });

    return () => {
      alive = false;
    };
  }, []);

  return state;
}
