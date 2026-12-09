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

app = FastAPI(title="AgriMind AI – Data Science API")
allowed_origins = os.environ.get("AGRIMIND_CORS_ORIGINS", "https://agrimind-ai-one.vercel.app/").split(",")
app.add_middleware(CORSMiddleware, allow_origins=[origin.strip() for origin in allowed_origins if origin.strip()], allow_methods=["*"], allow_headers=["*"])
_data, _cache = {}, {}

@app.exception_handler(AppError)
async def _app_err(_, e): return JSONResponse({"detail": e.msg}, status_code=e.status)
@app.exception_handler(Exception)
async def _any_err(_, e): return JSONResponse({"detail": "Internal server error", "error_type": type(e).__name__}, status_code=500)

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
    