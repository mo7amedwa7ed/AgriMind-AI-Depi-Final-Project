"""Dataset and model configuration.

Paths are resolved relative to the repository root so the application works
outside one developer's absolute Windows environment.
"""
from pathlib import Path
import os

BACKEND_ROOT = Path(__file__).resolve().parent
PROJECT_ROOT = BACKEND_ROOT.parent.parent

DATA_ROOT = PROJECT_ROOT / "Data"
MODELS_ROOT = PROJECT_ROOT / "models"

def _env_path(name, default):
    value = os.environ.get(name)
    return str(Path(value).expanduser()) if value else str(default)

SEED = 42
TASKS = {
    "crop": dict(
        name="Crop Recommendation",
        csv=_env_path("AGRIMIND_CROP_CSV", DATA_ROOT / "Crop Recommendation Dataset" / "Crop_recommendation.csv"),
        target="label",
        kind="clf",
        model=_env_path("AGRIMIND_CROP_MODEL", MODELS_ROOT / "crop_recommendation_model.pkl"),
        preprocess=None,
    ),
    "irrigation": dict(
        name="Irrigation Prediction",
        csv=_env_path("AGRIMIND_IRRIGATION_CSV", DATA_ROOT / "Irrigation Prediction Dataset" / "train.csv"),
        target="Irrigation_Need",
        kind="clf",
        model=_env_path("AGRIMIND_IRRIGATION_MODEL", MODELS_ROOT / "irrigation_prediction_model.pkl"),
        preprocess=None,
    ),
    "yield": dict(
        name="Yield Prediction",
        csv=_env_path("AGRIMIND_YIELD_CSV", DATA_ROOT / "crop Yeild prediction dataset" / "crop_yield_train.csv"),
        target="yield_tpha",
        kind="reg",
        model=_env_path("AGRIMIND_YIELD_MODEL", MODELS_ROOT / "crop_yield_prediction_model.pkl"),
        scaler=_env_path("AGRIMIND_YIELD_SCALER", MODELS_ROOT / "crop_yield_scaler.pkl"),
        preprocess="core.preprocessing:yield_features",
    ),
}
