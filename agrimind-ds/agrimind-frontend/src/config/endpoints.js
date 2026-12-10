/**
 * API ENDPOINT CONFIGURATION  (single place to edit)
 *
 * The backend source was NOT inspected. The paths below are UNVERIFIED defaults.
 * Open https://<your-backend>/docs (FastAPI Swagger) and align each path,
 * or override them with the VITE_*_ENDPOINT variables in .env.
 */
const env = import.meta.env;

export const ENDPOINTS = {
  crop: env.VITE_CROP_ENDPOINT || "/api/crop/predict",
  irrigation: env.VITE_IRRIGATION_ENDPOINT || "/api/irrigation/predict",
  yield: env.VITE_YIELD_ENDPOINT || "/api/yield/predict",
  // Optional. Must return an array of flat objects (or { data|rows: [...] }) with numeric columns.
  insights: env.VITE_INSIGHTS_ENDPOINT || "",
};
