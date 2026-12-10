/**
 * Centralized API client. All network access goes through `request`.
 * Base URL comes from VITE_API_URL; "/api" is never duplicated.
 */
import { ENDPOINTS } from "../config/endpoints";

const RAW_BASE = (import.meta.env.VITE_API_URL || "").trim();

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

/** Join base + path; if base already ends in /api and path starts with /api, drop one. */
export function buildUrl(path, base = RAW_BASE) {
  const cleanBase = base.replace(/\/+$/, "");
  let cleanPath = path.startsWith("/") ? path : `/${path}`;
  if (/\/api$/i.test(cleanBase) && /^\/api(\/|$)/i.test(cleanPath)) {
    cleanPath = cleanPath.slice(4) || "/";
  }
  return `${cleanBase}${cleanPath}`;
}

function describeDetail(detail) {
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) {
    // FastAPI validation errors: [{ loc: [...], msg: "..." }]
    return detail
      .map((d) => `${(d.loc || []).filter((l) => l !== "body").join(".") || "input"}: ${d.msg}`)
      .join("; ");
  }
  return "";
}

async function request(path, options = {}) {
  if (!RAW_BASE) {
    throw new ApiError("VITE_API_URL is not set. Copy .env.example to .env and set your backend URL.");
  }
  let response;
  try {
    response = await fetch(buildUrl(path), {
      ...options,
      headers: { "Content-Type": "application/json", Accept: "application/json", ...options.headers },
    });
  } catch {
    throw new ApiError("Could not reach the server. Check your connection and the backend URL, then try again.");
  }
  const text = await response.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }

  if (!response.ok) {
    const detail = data && typeof data === "object" ? describeDetail(data.detail ?? data.message) : "";
    throw new ApiError(detail || `The server returned an error (${response.status}).`, response.status);
  }
  return data;
}

export const predict = (name, body) =>
  request(ENDPOINTS[name], { method: "POST", body: JSON.stringify(body) });

export const fetchInsightsData = () => {
  if (!ENDPOINTS.insights) return Promise.resolve(null);
  return request(ENDPOINTS.insights, { method: "GET" });
};
