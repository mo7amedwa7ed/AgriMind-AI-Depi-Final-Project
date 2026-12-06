import numpy as np
import pandas as pd


YIELD_FEATURES = [
    "soil_ph", "soil_moisture", "avg_temperature", "total_rainfall",
    "fertilizer_amount", "pesticide_usage", "sunlight_hours",
    "nitrogen_content", "phosphorus_content", "potassium_content",
    "irrigation_frequency", "month_sin", "month_cos",
    "crop_type_Corn", "crop_type_Rice", "crop_type_Soybean", "crop_type_Wheat",
    "region_East", "region_North", "region_South", "region_West",
    "season_Spring", "season_Summer",
]


def yield_features(df: pd.DataFrame) -> pd.DataFrame:
    """Reproduce the 23-feature training representation without changing the model."""
    out = df.copy()
    out = out.drop(columns=["id", "field_id", "harvest_date"], errors="ignore")
    if "harvest_date" in df.columns:
        month = pd.to_datetime(df["harvest_date"], errors="coerce").dt.month
    else:
        raise ValueError("Yield dataset must contain harvest_date")
    out = out.drop(columns=["harvest_month", "harvest_day"], errors="ignore")
    out["month_sin"] = np.sin(2 * np.pi * month / 12)
    out["month_cos"] = np.cos(2 * np.pi * month / 12)

    for column in ("crop_type", "region", "season"):
        if column not in out.columns:
            raise ValueError(f"Yield dataset must contain {column}")

    out = pd.get_dummies(out, columns=["crop_type", "region", "season"], drop_first=True, dtype=int)
    missing = [column for column in YIELD_FEATURES if column not in out.columns]
    if missing:
        for column in missing:
            out[column] = 0
    return out[YIELD_FEATURES].replace([np.inf, -np.inf], np.nan).dropna()
