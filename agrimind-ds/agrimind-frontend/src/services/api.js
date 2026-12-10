
import { ENDPOINTS } from "../config/endpoints";

const RAW_BASE = (import.meta.env.VITE_API_URL || "").trim();

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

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
    return detail
      .map((d) => `${(d.loc || []).filter((l) => l !== "body").join(".") || "input"}: ${d.msg}`)
      .join("; ");
  }

  return "";
}

async function request(path, options = {}) {
  if (!RAW_BASE) {
    throw new ApiError("VITE_API_URL is not set.");
  }

  let response;

  try {
    response = await fetch(buildUrl(path), {
      ...options,
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        ...options.headers,
      },
    });
  } catch {
    throw new ApiError("Could not reach the backend server.");
  }

  const text = await response.text();
  let data = null;

  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }

  if (!response.ok) {
    const detail =
      data && typeof data === "object"
        ? describeDetail(data.detail ?? data.message)
        : "";

    throw new ApiError(
      detail || `Server error (${response.status}).`,
      response.status
    );
  }

  return data;
}

export const predict = (name, body) =>
  request(ENDPOINTS[name], {
    method: "POST",
    body: JSON.stringify(body),
  });

export const fetchInsightsData = () => {
  if (!ENDPOINTS.insights) return Promise.resolve(null);
  return request(ENDPOINTS.insights);
};

// Fetch EDA overview for a specific agricultural task.
export const fetchEDA = (task) =>
  request(`/api/${task}/eda`);

// Fetch actual records for a scatter chart.
export const fetchScatter = (task, x, y, limit = 500) => {
  const params = new URLSearchParams({
    x,
    y,
    limit: String(limit),
  });

  return request(`/api/${task}/eda/scatter?${params.toString()}`);
};
