import pandas as pd
from sklearn.ensemble import RandomForestClassifier, RandomForestRegressor, GradientBoostingClassifier, GradientBoostingRegressor
from sklearn.linear_model import LogisticRegression, LinearRegression, Ridge
from sklearn.neighbors import KNeighborsClassifier
from sklearn.model_selection import GridSearchCV, cross_validate
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from config import SEED
def candidates(kind):
    S = StandardScaler
    if kind == "clf":
        return {"Random Forest": (RandomForestClassifier(random_state=SEED), {"n_estimators": [100, 300], "max_depth": [None, 10, 20]}),
                "Gradient Boosting": (GradientBoostingClassifier(random_state=SEED), {"n_estimators": [100, 200], "learning_rate": [.05, .1]}),
                "Logistic Regression": (make_pipeline(S(), LogisticRegression(max_iter=2000)), {"logisticregression__C": [.1, 1, 10]}),
                "KNN": (make_pipeline(S(), KNeighborsClassifier()), {"kneighborsclassifier__n_neighbors": [3, 5, 9]})}
    return {"Linear Regression": (LinearRegression(), {}),
            "Ridge": (make_pipeline(S(), Ridge()), {"ridge__alpha": [.1, 1, 10]}),
            "Random Forest": (RandomForestRegressor(random_state=SEED), {"n_estimators": [100, 300], "max_depth": [None, 10, 20]}),
            "Gradient Boosting": (GradientBoostingRegressor(random_state=SEED), {"n_estimators": [100, 200], "learning_rate": [.05, .1]})}
SC = {"clf": dict(Accuracy="accuracy", Precision="precision_weighted", Recall="recall_weighted", F1="f1_weighted"),
      "reg": dict(MAE="neg_mean_absolute_error", RMSE="neg_root_mean_squared_error", R2="r2")}
def compare(X, y, kind, tune=True, cv=5):
    """Tuning is NESTED (inner 3-fold grid search inside each outer fold): scores are not optimistic."""
    rows, first = {}, list(SC[kind].items())[0]
    for n, (est, grid) in candidates(kind).items():
        m = GridSearchCV(est, grid, cv=3, n_jobs=-1) if (tune and grid) else est
        r = cross_validate(m, X, y, cv=cv, scoring=SC[kind])
        rows[n] = {k: abs(r[f"test_{v}"].mean()) if k in ("MAE", "RMSE") else r[f"test_{v}"].mean() for k, v in SC[kind].items()}
        rows[n]["std_" + first[0]] = r[f"test_{first[1]}"].std()
    return pd.DataFrame(rows).T
def best_params(X, y, kind, name):
    est, grid = candidates(kind)[name]
    return GridSearchCV(est, grid, cv=3, n_jobs=-1).fit(X, y).best_params_ if grid else {}
