import numpy as np, pandas as pd
from sklearn.ensemble import RandomForestClassifier, RandomForestRegressor
from sklearn.linear_model import LinearRegression
from sklearn.feature_selection import SelectKBest, mutual_info_classif, mutual_info_regression
from sklearn.inspection import permutation_importance
from sklearn.model_selection import cross_val_score, train_test_split
from sklearn.pipeline import Pipeline
from config import SEED
def _rf(kind): return (RandomForestClassifier if kind == "clf" else RandomForestRegressor)(n_estimators=200, random_state=SEED, n_jobs=-1)
def _mi(kind): return mutual_info_classif if kind == "clf" else mutual_info_regression
def importance(X, y, kind):
    Xtr, Xte, ytr, yte = train_test_split(X, y, test_size=.25, random_state=SEED)
    m = _rf(kind).fit(Xtr, ytr)
    pi = permutation_importance(m, Xte, yte, n_repeats=10, random_state=SEED, n_jobs=-1)
    return pd.DataFrame({"impurity": m.feature_importances_, "permutation": pi.importances_mean,
                         "mutual_info": _mi(kind)(X, y, random_state=SEED)}, index=X.columns).sort_values("permutation", ascending=False)
def log_columns(X, thr=1.0): return [c for c in X if X[c].min() >= 0 and abs(X[c].skew()) > thr]
def transform(X, cols):
    Xt = X.copy(); Xt[cols] = np.log1p(Xt[cols]); return Xt
def before_after(X, y, kind, k, cv=5):
    """Model family mirrors the originals (RF for clf, LinearRegression for reg). Selection runs inside CV: no leakage."""
    sc = "accuracy" if kind == "clf" else "r2"
    mk = (lambda: _rf(kind)) if kind == "clf" else LinearRegression
    cols = log_columns(X); Xt = transform(X, cols)
    runs = {"Baseline (raw)": (X, mk()), "Transformed": (Xt, mk()),
            f"Transformed + top-{k}": (Xt, Pipeline([("s", SelectKBest(_mi(kind), k=min(k, X.shape[1]))), ("m", mk())]))}
    rows = []
    for n, (d, m) in runs.items():
        s = cross_val_score(m, d, y, cv=cv, scoring=sc); rows.append((n, s.mean(), s.std()))
    return pd.DataFrame(rows, columns=["setup", "score", "std"]).set_index("setup"), cols
