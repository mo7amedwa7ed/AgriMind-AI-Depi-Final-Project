import importlib, os, pandas as pd
class AppError(Exception):
    def __init__(self, status, msg): self.status, self.msg = status, msg
def load(cfg):
    if not os.path.exists(cfg["csv"]): raise AppError(404, f"Dataset not found: {cfg['csv']} (edit config.py)")
    df = pd.read_csv(cfg["csv"]).dropna()
    if cfg["target"] not in df: raise AppError(422, f"Target column '{cfg['target']}' not in dataset. Columns: {list(df.columns)}")
    y = df[cfg["target"]]; X = df.drop(columns=[cfg["target"]])
    if cfg.get("preprocess"):  # reuse the project's own preprocessing
        mod, fn = cfg["preprocess"].split(":"); X = getattr(importlib.import_module(mod), fn)(X)
    else:
        if cfg["target"] == "Irrigation_Need":
            X = X.drop(columns=["id"], errors="ignore")
        elif cfg["target"] == "yield_tpha":
            X = X.drop(columns=["id", "field_id", "harvest_date"], errors="ignore")
        X = X.select_dtypes("number")
    if X.shape[1] == 0: raise AppError(422, "No numeric features after preprocessing.")
    return df, X, y
