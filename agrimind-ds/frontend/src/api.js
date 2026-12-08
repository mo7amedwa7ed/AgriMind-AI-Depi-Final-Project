
import { useEffect, useState } from "react";

const B = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

export async function api(path, opts) {
  const endpoint = path.startsWith("/api/")
    ? path
    : `/api${path.startsWith("/") ? path : `/${path}`}`;

  let r;

  try {
    r = await fetch(`${B}${endpoint}`, opts);
  } catch (e) {
    throw new Error(`API connection failed: ${e.message}`);
  }

  const d = await r.json().catch(() => null);

  if (!r.ok) {
    throw new Error(
      typeof d?.detail === "string"
        ? d.detail
        : d?.detail?.[0]?.msg || `HTTP ${r.status}`
    );
  }

  return d;
}

export function useApi(path) {
  const [s, set] = useState({
    data: null,
    error: null,
    loading: true
  });

  useEffect(() => {
    let live = true;

    set({ data: null, error: null, loading: true });

    api(path)
      .then(data =>
        live && set({ data, error: null, loading: false })
      )
      .catch(e =>
        live && set({ data: null, error: e.message, loading: false })
      );

    return () => {
      live = false;
    };
  }, [path]);

  return s;
}
