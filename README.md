# AgriMind AI

AgriMind AI is a React + FastAPI Data Science platform for three scikit-learn systems:

| System | Original artifact | Output |
|---|---|---|
| Crop Recommendation | `models/crop_recommendation_model.pkl` | Recommended crop and class probabilities |
| Irrigation Prediction | `models/irrigation_prediction_model.pkl` | Low, Medium, or High |
| Crop Yield | `models/crop_yield_prediction_model.pkl` and `models/crop_yield_scaler.pkl` | tons/hectare and tons/feddan |

Yield output is productivity, not total farm production. Tons/feddan is calculated as tons/hectare × `0.42`.

## Architecture

- `agrimind-ds/frontend/`: React 18, Vite, Tailwind, and Recharts.
- `agrimind-ds/backend/`: FastAPI API, Pydantic request models, data analysis, model comparison, and SHAP.
- `Data/`: project datasets used for EDA and evaluation.
- `Notebooks/`: original training and analysis notebooks.
- `models/`: existing trained artifacts. These are loaded read-only.

## Install

```powershell
python -m pip install -r requirements.txt
cd agrimind-ds/frontend
npm.cmd install
```

Use the same scikit-learn and joblib environment used to create the existing pickle files.

## Run

Backend:

```powershell
cd agrimind-ds/backend
python -m uvicorn main:app --reload --port 8000
```

Frontend:

```powershell
cd agrimind-ds/frontend
npm.cmd run dev
```

Open `http://localhost:5173` and API documentation at `http://localhost:8000/docs`.

## API prediction endpoints

| Endpoint | Body |
|---|---|
| `POST /api/crop/predict` | Nitrogen, phosphorus, potassium, temperature, humidity, pH, rainfall |
| `POST /api/irrigation/predict` | 19 irrigation pipeline features in `IrrigationPredictionRequest` |
| `POST /api/yield/predict` | 11 numeric fields, month, and optional crop/region/season categories |

The generic equivalents are `POST /api/{task}/predict` for `crop`, `irrigation`, and `yield`.

## Environment variables

- `AGRIMIND_CROP_CSV`, `AGRIMIND_IRRIGATION_CSV`, `AGRIMIND_YIELD_CSV`
- `AGRIMIND_CROP_MODEL`, `AGRIMIND_IRRIGATION_MODEL`, `AGRIMIND_YIELD_MODEL`, `AGRIMIND_YIELD_SCALER`
- `AGRIMIND_CORS_ORIGINS`: comma-separated allowed frontend origins
- `VITE_API_URL`: frontend API base URL; defaults to `/api` and uses the Vite proxy

## Tests

```powershell
python -m pytest tests -q
cd agrimind-ds/frontend
npm.cmd run build
```
