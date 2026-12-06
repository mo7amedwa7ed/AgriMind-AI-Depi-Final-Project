import { useEffect, useState } from "react";
const B = import.meta.env.VITE_API_URL || "/api";
export async function api(path, opts) {
  let r; try { r = await fetch(B + path, opts); } catch { throw new Error("Cannot reach the API. Is the FastAPI server running on :8000?"); }
  const d = await r.json().catch(() => null);
  if (!r.ok) throw new Error(typeof d?.detail === "string" ? d.detail : d?.detail?.[0]?.msg || `HTTP ${r.status}`);
  return d;
}
export function useApi(path) {
  const [s, set] = useState({ data: null, error: null, loading: true });
  useEffect(() => {
    let live = true; set({ data: null, error: null, loading: true });
    api(path).then(data => live && set({ data, error: null, loading: false })).catch(e => live && set({ data: null, error: e.message, loading: false }));
    return () => { live = false; };
  }, [path]);
  return s;
}
