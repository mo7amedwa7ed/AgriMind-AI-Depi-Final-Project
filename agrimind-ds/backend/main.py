import json, math, os, joblib, numpy as np, pandas as pd
from typing import Dict
from fastapi import FastAPI, Query, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from config import TASKS
from core import common, eda, stats, features, models, explain
from core.common import AppError
import hashlib
from pathlib import Path
import sklearn
import hashlib

app = FastAPI(title="AgriMind AI – Data Science API")
allowed_origins = os.environ.get(
    "AGRIMIND_CORS_ORIGINS",
    "https://agrimind-ai-one.vercel.app,http://localhost:5173,http://127.0.0.1:5173"
).split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in allowed_origins if origin.strip()],
    allow_methods=["*"],
    allow_headers=["*"]
)

@app.exception_handler(AppError)
async def _app_err(_, e): return JSONResponse({"detail": e.msg}, status_code=e.status)
@app.exception_handler(Exception)
async def _any_err(_, e): return JSONResponse({"detail": "Internal server error", "error_type": type(e).__name__}, status_code=500)

_data = {}

def ctx(task):
    if task not in TASKS: raise AppError(404, f"Unknown task '{task}'. Valid: {list(TASKS)}")
    if task not in _data: _data[task] = common.load(TASKS[task])
    return (*_data[task], TASKS[task])
def tbl(d, name="feature"): return json.loads(d.rename_axis(name).reset_index().to_json(orient="records"))
def col(X, f):
    if f not in X.columns: raise AppError(422, f"Unknown feature '{f}'. Valid: {list(X.columns)}")
    return X[f]

@app.get("/api/health")
def health(): return {"status": "ok"}


@app.get("/api/debug/version")
def debug_version():
    return {
        "sklearn_version": sklearn.__version__,
        "numpy_version": np.__version__,
        "python_version": os.sys.version,
    }


@app.get("/api/tasks")
def tasks():
    import os
    rows = []
    for slug, cfg in TASKS.items():
        model_ok = os.path.exists(cfg["model"])
        if slug == "yield":
            model_ok = model_ok and os.path.exists(cfg["scaler"])
        rows.append(dict(slug=slug, name=cfg["name"], kind=cfg["kind"], data_ok=os.path.exists(cfg["csv"]), model_ok=model_ok))
    return rows

class CropPredictionRequest(BaseModel):
    N: float
    P: float
    K: float
    temperature: float
    humidity: float
    ph: float
    rainfall: float


class IrrigationPredictionRequest(BaseModel):
    Soil_Type: str
    Soil_pH: float
    Soil_Moisture: float
    Organic_Carbon: float
    Electrical_Conductivity: float
    Temperature_C: float
    Humidity: float
    Rainfall_mm: float
    Sunlight_Hours: float
    Wind_Speed_kmh: float
    Crop_Type: str
    Crop_Growth_Stage: str
    Season: str
    Irrigation_Type: str
    Water_Source: str
    Field_Area_hectare: float
    Mulching_Used: str
    Previous_Irrigation_mm: float
    Region: str


class YieldPredictionRequest(BaseModel):
    soil_ph: float
    soil_moisture: float
    avg_temperature: float
    total_rainfall: float
    fertilizer_amount: float
    pesticide_usage: float
    sunlight_hours: float
    nitrogen_content: float
    phosphorus_content: float
    potassium_content: float
    irrigation_frequency: float
    month: int
    crop_type: str = "__baseline__"
    region: str = "__baseline__"
    season: str = "__baseline__"


def _finite(payload):
    for key, value in payload.items():
        if isinstance(value, (int, float)) and not math.isfinite(float(value)):
            raise AppError(422, f"{key} must be a finite number")


def _payload(req):
    return req.model_dump() if hasattr(req, "model_dump") else req.dict()


def _model(task):
    path = TASKS[task]["model"]
    if not os.path.exists(path):
        raise AppError(404, f"Model not found: {path}")
    return joblib.load(path)

@app.get("/api/debug/model-file/{task}")
def debug_model_file(task: str):
    if task not in TASKS:
        raise AppError(404, "Unknown task")

    path = TASKS[task]["model"]

    if not os.path.exists(path):
        return {
            "exists": False,
            "path": path
        }

    with open(path, "rb") as f:
        file_hash = hashlib.sha256()
        first_bytes = f.read(150)
        file_hash.update(first_bytes)

        while True:
            chunk = f.read(1024 * 1024)
            if not chunk:
                break
            file_hash.update(chunk)

    return {
        "exists": True,
        "path": path,
        "size": os.path.getsize(path),
        "sha256": file_hash.hexdigest(),
        "header": first_bytes[:50].decode("utf-8", errors="replace"),
        "is_lfs_pointer": first_bytes.startswith(
            b"version https://git-lfs.github.com/spec/v1"
        )
    }

@app.post("/api/crop/predict")
def predict_crop(req: CropPredictionRequest):
    values = _payload(req)
    _finite(values)
    model = _model("crop")
    names = list(getattr(model, "feature_names_in_", []))
    if names and set(names) != set(values):
        raise AppError(422, f"Model feature mismatch. Expected: {names}")
    frame = pd.DataFrame([[values[name] for name in (names or list(values))]], columns=(names or list(values)))
    prediction = str(np.ravel(model.predict(frame))[0])
    result = {"prediction": prediction}
    if hasattr(model, "predict_proba"):
        probabilities = model.predict_proba(frame)[0]
        classes = list(model.classes_)
        ranking = sorted(
            [{"crop": str(classes[i]), "probability": float(probabilities[i])} for i in range(len(classes))],
            key=lambda item: item["probability"],
            reverse=True,
        )
        result["probabilities"] = ranking
    return result


@app.post("/api/irrigation/predict")
def predict_irrigation(req: IrrigationPredictionRequest):
    values = _payload(req)
    _finite(values)
    model = _model("irrigation")
    names = list(model.feature_names_in_) if hasattr(model, "feature_names_in_") else None
    if names is None:
        raise AppError(422, "Irrigation model does not expose its required feature names")
    missing = [name for name in names if name not in values]
    if missing:
        raise AppError(422, f"Missing irrigation features: {missing}")
    frame = pd.DataFrame([[values[name] for name in names]], columns=names)
    prediction = str(np.ravel(model.predict(frame))[0])
    result = {"prediction": prediction}
    if hasattr(model, "predict_proba"):
        probabilities = model.predict_proba(frame)[0]
        classes = list(model.classes_)
        result["probabilities"] = [
            {"level": str(classes[i]), "probability": float(probabilities[i])} for i in range(len(classes))
        ]
    return result


@app.post("/api/yield/predict")
def predict_yield(req: YieldPredictionRequest):
    values = _payload(req)
    _finite(values)
    if not 1 <= values["month"] <= 12:
        raise AppError(422, "month must be between 1 and 12")
    crop_options = {"Corn", "Rice", "Soybean", "Wheat", "__baseline__"}
    region_options = {"East", "North", "South", "West", "__baseline__"}
    season_options = {"Spring", "Summer", "__baseline__"}
    if values["crop_type"] not in crop_options:
        raise AppError(422, f"crop_type must be one of {sorted(crop_options)}")
    if values["region"] not in region_options:
        raise AppError(422, f"region must be one of {sorted(region_options)}")
    if values["season"] not in season_options:
        raise AppError(422, f"season must be one of {sorted(season_options)}")

    numeric_names = [
        "soil_ph", "soil_moisture", "avg_temperature", "total_rainfall",
        "fertilizer_amount", "pesticide_usage", "sunlight_hours",
        "nitrogen_content", "phosphorus_content", "potassium_content",
        "irrigation_frequency",
    ]
    row = {name: float(values[name]) for name in numeric_names}
    angle = 2 * math.pi * values["month"] / 12
    row["month_sin"] = math.sin(angle)
    row["month_cos"] = math.cos(angle)
    for prefix, options, chosen in (
        ("crop_type", ("Corn", "Rice", "Soybean", "Wheat"), values["crop_type"]),
        ("region", ("East", "North", "South", "West"), values["region"]),
        ("season", ("Spring", "Summer"), values["season"]),
    ):
        for option in options:
            row[f"{prefix}_{option}"] = 1.0 if chosen == option else 0.0
    feature_names = [
        *numeric_names, "month_sin", "month_cos",
        "crop_type_Corn", "crop_type_Rice", "crop_type_Soybean", "crop_type_Wheat",
        "region_East", "region_North", "region_South", "region_West",
        "season_Spring", "season_Summer",
    ]
    raw = pd.DataFrame([[row[name] for name in feature_names]], columns=feature_names)
    scaler = joblib.load(TASKS["yield"]["scaler"])
    scaled = pd.DataFrame(scaler.transform(raw), columns=scaler.feature_names_in_)
    model = _model("yield")
    tons_per_hectare = float(np.ravel(model.predict(scaled.to_numpy()))[0])
    return {
        "tons_per_hectare": tons_per_hectare,
        "tons_per_feddan": tons_per_hectare * 0.42,
    }


@app.post("/api/{task}/predict")
def predict_task(task: str, payload: dict):
    if task == "crop":
        return predict_crop(CropPredictionRequest(**payload))
    if task == "irrigation":
        return predict_irrigation(IrrigationPredictionRequest(**payload))
    if task == "yield":
        return predict_yield(YieldPredictionRequest(**payload))
    raise AppError(404, f"Unknown task '{task}'. Valid: crop, irrigation, yield")

@app.get("/api/{task}/eda")
def eda_overview(task: str):
    df, X, y, cfg = ctx(task)
    return dict(rows=len(df), features=list(X.columns), describe=tbl(eda.describe(X)), outliers=tbl(eda.outliers(X)),
                insights=eda.insights(X, y, cfg["kind"]), corr=dict(labels=list(X.columns), matrix=X.corr().round(3).values.tolist()))

@app.get("/api/{task}/eda/distribution")
def distribution(task: str, feature: str, bins: int = Query(20, ge=5, le=60)):
    _, X, _, _ = ctx(task); s = col(X, feature)
    return dict(histogram=eda.histogram(s, bins), box=eda.boxstats(s))

@app.get("/api/{task}/eda/scatter")
def scatter(task: str, x: str, y: str, limit: int = Query(500, ge=10, le=2000)):
    df, X, t, cfg = ctx(task); col(X, x); col(X, y)
    d = X[[x, y]].copy(); d["group"] = t.astype(str) if cfg["kind"] == "clf" else None
    return json.loads(d.sample(min(limit, len(d)), random_state=0).to_json(orient="records"))

@app.get("/api/{task}/stats")
def statistics(task: str):
    _, X, y, cfg = ctx(task)
    return dict(kind=cfg["kind"], tests=tbl(stats.feature_tests(X, y, cfg["kind"])), normality=tbl(stats.normality(X)))

@app.get("/api/{task}/features")
def feature_eng(task: str, k: int = Query(3, ge=1)):
    _, X, y, cfg = ctx(task)
    if k > X.shape[1]: raise AppError(422, f"k must be <= number of features ({X.shape[1]})")
    key = (task, "imp")
    if key not in _cache: _cache[key] = tbl(features.importance(X, y, cfg["kind"]))
    res, cols = features.before_after(X, y, cfg["kind"], k)
    return dict(importance=_cache[key], before_after=tbl(res, "setup"), log_transformed=cols, metric="accuracy" if cfg["kind"] == "clf" else "r2")

class CompareReq(BaseModel): tune: bool = True
@app.post("/api/{task}/compare")
def compare(task: str, req: CompareReq):
    _, X, y, cfg = ctx(task); kind = cfg["kind"]
    r = models.compare(X, y, kind, req.tune)
    metrics = [c for c in r.columns if not c.startswith("std")]
    best = r[metrics[0] if kind == "clf" else "R2"].idxmax()
    return dict(kind=kind, metrics=metrics, rows=tbl(r, "model"), best=best, best_params=models.best_params(X, y, kind, best) if req.tune else {})

def _shap(task):
    if task not in _cache:
        df, X, _, cfg = ctx(task)
        m = explain.load_model(cfg["model"])
        if task == "yield":
            raw_df = df.drop(columns=["id", "field_id", "yield_tpha"], errors="ignore")
            from core.preprocessing import yield_features
            X = yield_features(raw_df)
            scaler = explain.load_model(cfg["scaler"])
            X = pd.DataFrame(scaler.transform(X), columns=scaler.feature_names_in_)
        elif task == "irrigation":
            names = list(getattr(m, "feature_names_in_", []))
            if not names:
                raise AppError(422, "Irrigation model does not expose its training feature names; SHAP input cannot be verified.")
            if list(df[names].columns) != names:
                raise AppError(422, f"Irrigation SHAP features do not match model training order: {names}")
            X = df[names]
        _cache[task] = (m, *explain.compute(m, X))
    return _cache[task]
@app.get("/api/{task}/explain/global")
def explain_global(task: str):
    m, Xs, sv, method = _shap(task)
    return dict(n_samples=len(Xs), method=method, importance=explain.global_importance(Xs, sv))
@app.get("/api/{task}/explain/local")
def explain_local(task: str, index: int = Query(0, ge=0)):
    m, Xs, sv, _ = _shap(task)
    if index >= len(Xs): raise AppError(422, f"index must be < {len(Xs)}")
    return dict(index=index, n_samples=len(Xs), **explain.local(m, Xs, sv, index))




import hashlib

@app.get("/api/debug/model-check")
def model_check():
    path = Path(MODELS_ROOT) / "irrigation_prediction_model.pkl"

    if not path.exists():
        return {"exists": False}

    h = hashlib.sha256()

    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            h.update(chunk)

    return {
        "exists": True,
        "size": path.stat().st_size,
        "sha256": h.hexdigest()
    }