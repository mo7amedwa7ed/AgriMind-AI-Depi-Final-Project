import sys
from pathlib import Path

import joblib
import pandas as pd
from fastapi.testclient import TestClient


ROOT = Path(__file__).resolve().parents[1]
BACKEND = ROOT / "agrimind-ds" / "backend"
sys.path.insert(0, str(BACKEND))

import main  # noqa: E402


client = TestClient(main.app)


def test_health_and_tasks():
    assert client.get("/api/health").json() == {"status": "ok"}
    tasks = {item["slug"]: item for item in client.get("/api/tasks").json()}
    assert set(tasks) == {"crop", "irrigation", "yield"}
    assert all(item["data_ok"] for item in tasks.values())
    assert all(item["model_ok"] for item in tasks.values())


def test_crop_prediction():
    response = client.post("/api/crop/predict", json={
        "N": 90, "P": 42, "K": 43, "temperature": 25,
        "humidity": 80, "ph": 6.5, "rainfall": 200,
    })
    assert response.status_code == 200
    body = response.json()
    assert body["prediction"]
    assert body["probabilities"][0]["probability"] >= body["probabilities"][-1]["probability"]


def test_irrigation_prediction():
    payload = {
        "Soil_Type": "Clay", "Soil_pH": 6.5, "Soil_Moisture": 30,
        "Organic_Carbon": 1.2, "Electrical_Conductivity": 1.0,
        "Temperature_C": 25, "Humidity": 60, "Rainfall_mm": 50,
        "Sunlight_Hours": 8, "Wind_Speed_kmh": 12, "Crop_Type": "Wheat",
        "Crop_Growth_Stage": "Vegetative", "Season": "Summer",
        "Irrigation_Type": "Drip", "Water_Source": "Groundwater",
        "Field_Area_hectare": 2, "Mulching_Used": "Yes",
        "Previous_Irrigation_mm": 20, "Region": "North",
    }
    response = client.post("/api/irrigation/predict", json=payload)
    assert response.status_code == 200
    assert response.json()["prediction"] in {"Low", "Medium", "High"}


def test_yield_prediction_and_feddan_conversion():
    payload = {
        "soil_ph": 6.5, "soil_moisture": 30, "avg_temperature": 25,
        "total_rainfall": 600, "fertilizer_amount": 150,
        "pesticide_usage": 5, "sunlight_hours": 8,
        "nitrogen_content": 1.5, "phosphorus_content": 0.8,
        "potassium_content": 1.2, "irrigation_frequency": 3,
        "month": 6, "crop_type": "__baseline__", "region": "__baseline__", "season": "__baseline__",
    }
    response = client.post("/api/yield/predict", json=payload)
    assert response.status_code == 200
    body = response.json()
    assert body["tons_per_feddan"] == body["tons_per_hectare"] * 0.42


def test_invalid_predictions_return_422():
    assert client.post("/api/crop/predict", json={"N": 1}).status_code == 422
    assert client.post("/api/yield/predict", json={
        "soil_ph": 6.5, "soil_moisture": 30, "avg_temperature": 25,
        "total_rainfall": 600, "fertilizer_amount": 150,
        "pesticide_usage": 5, "sunlight_hours": 8,
        "nitrogen_content": 1.5, "phosphorus_content": 0.8,
        "potassium_content": 1.2, "irrigation_frequency": 3,
        "month": 13,
    }).status_code == 422


def test_real_artifact_feature_contracts():
    crop = joblib.load(ROOT / "models" / "crop_recommendation_model.pkl")
    irrigation = joblib.load(ROOT / "models" / "irrigation_prediction_model.pkl")
    yield_model = joblib.load(ROOT / "models" / "crop_yield_prediction_model.pkl")
    scaler = joblib.load(ROOT / "models" / "crop_yield_scaler.pkl")
    assert list(crop.feature_names_in_) == ["N", "P", "K", "temperature", "humidity", "ph", "rainfall"]
    assert list(irrigation.feature_names_in_) == [
        "Soil_Type", "Soil_pH", "Soil_Moisture", "Organic_Carbon",
        "Electrical_Conductivity", "Temperature_C", "Humidity", "Rainfall_mm",
        "Sunlight_Hours", "Wind_Speed_kmh", "Crop_Type", "Crop_Growth_Stage",
        "Season", "Irrigation_Type", "Water_Source", "Field_Area_hectare",
        "Mulching_Used", "Previous_Irrigation_mm", "Region",
    ]
    assert yield_model.n_features_in_ == 23
    assert scaler.n_features_in_ == 23


def test_irrigation_shap_uses_fitted_encoding_and_matches_prediction():
    response = client.get("/api/irrigation/explain/global")
    assert response.status_code == 200, response.text
    global_result = response.json()
    assert global_result["method"] == "TreeSHAP (Saabas approximation)"

    model = joblib.load(ROOT / "models" / "irrigation_prediction_model.pkl")
    df, _, _, _ = main.ctx("irrigation")
    sample = df[list(model.feature_names_in_)].sample(200, random_state=0).iloc[[0]]
    expected_prediction = str(model.predict(sample)[0])

    local_response = client.get("/api/irrigation/explain/local?index=0")
    assert local_response.status_code == 200, local_response.text
    local_result = local_response.json()

    fitted_names = list(model.named_steps["preprocessor"].get_feature_names_out())
    assert global_result["n_samples"] == 200
    assert {item["feature"] for item in global_result["importance"]} == set(fitted_names)
    assert local_result["prediction"] == expected_prediction
    assert {item["feature"] for item in local_result["contributions"]} == set(fitted_names)
    assert all(isinstance(item["feature_value"], float) for item in local_result["contributions"])
    assert all(isinstance(item["shap"], float) for item in local_result["contributions"])
