# AgriMind AI – Frontend

Standalone React + Vite frontend for the AgriMind AI FastAPI backend.
Pages: Dashboard (default route), Crop, Irrigation, Yield, Relationships & Insights.
No backend, model or dataset files are needed to run it.

## Run

```bash
npm install
cp .env.example .env     # already included as .env
npm run dev              # http://localhost:5173
npm run build            # production build in dist/
```

## Connect to your backend

The backend source was not inspected, so endpoint paths and field names are **unverified defaults**. Three files control everything:

| File | What to edit |
| --- | --- |
| `.env` | `VITE_API_URL` and optional `VITE_*_ENDPOINT` paths |
| `src/config/endpoints.js` | Default endpoint paths (`/api/crop/predict`, `/api/irrigation/predict`, `/api/yield/predict`) |
| `src/config/forms.js` | Input fields, ranges, request payload (`buildPayload`) and response keys (`resultKeys`, `unitKeys`) |

Steps:
1. Open `<VITE_API_URL>/docs` (FastAPI Swagger) and compare each route and request schema.
2. Fix paths in `.env` or `endpoints.js`.
3. Make each field `key` in `forms.js` match the request property name; adjust labels, units and ranges.
4. If the response uses other property names, add them to `resultKeys`. If nothing matches, the UI shows the raw JSON instead of guessing.

`src/services/api.js` is the only file that calls `fetch`. It joins the base URL and path without duplicating `/api`: `VITE_API_URL` may end with `/api` or not. FastAPI validation errors (422) are shown as readable messages.

CORS: the backend must allow this frontend's origin (for example `http://localhost:5173`). That is a backend setting and is not changed here.

## Connecting insights data

The Dashboard charts and the Relationships page are computed from real records only. Set `VITE_INSIGHTS_ENDPOINT` to a GET endpoint returning an array of flat objects (or `{ "data": [...] }`), with numeric columns such as rainfall, soil moisture, temperature, yield:

```json
[{ "rainfall": 120, "temperature": 24.5, "yield": 3.4 }]
```

Pearson correlations, the heatmap and scatter plots are calculated in `src/utils/stats.js`. Without data, empty states are shown and no values are invented.

## Structure

```
src/
  config/      endpoints.js, forms.js      ← integration points
  services/    api.js                      ← centralized client
  hooks/       useInsightsData.js
  utils/       stats.js
  components/  Layout, UI, PredictionForm, ResultPanel, CorrelationHeatmap, ScatterCard
  pages/       Dashboard, PredictionPage, Insights
```
