import joblib, os, numpy as np, shap
import pandas as pd
from .common import AppError
def load_model(path):
    if not os.path.exists(path): raise AppError(404, f"Original model not found: {path} (edit config.py)")
    return joblib.load(path)
def _explainer(model, Xs):
    if hasattr(model, "estimators_"): return shap.TreeExplainer(model)
    if hasattr(model, "coef_"): return shap.LinearExplainer(model, Xs)
    return shap.Explainer(model.predict, Xs)


def _pipeline_parts(model):
    steps = getattr(model, "steps", None)
    if not steps:
        return None
    fitted_steps = dict(steps)
    preprocessor = fitted_steps.get("preprocessor")
    estimator = steps[-1][1]
    if preprocessor is None or not hasattr(preprocessor, "transform"):
        raise AppError(422, "SHAP cannot explain this pipeline: fitted preprocessing step was not found.")
    if not hasattr(preprocessor, "get_feature_names_out"):
        raise AppError(422, "SHAP cannot explain this pipeline: preprocessing does not expose transformed feature names.")
    return preprocessor, estimator


def _explanation_input(model, X):
    parts = _pipeline_parts(model)
    if parts is None:
        return model, X

    preprocessor, estimator = parts
    expected = list(getattr(model, "feature_names_in_", []))
    actual = list(X.columns)
    if not expected or actual != expected:
        raise AppError(
            422,
            f"SHAP input schema mismatch. Expected the model's training columns in order: {expected}; received: {actual}",
        )
    try:
        transformed_names = list(preprocessor.get_feature_names_out())
        transformed = preprocessor.transform(X)
    except Exception as e:
        raise AppError(
            422,
            f"SHAP could not apply the model's fitted preprocessing "
            f"({type(e).__name__}: {e}). Check the original categorical values and feature schema.",
        ) from e
    if hasattr(transformed, "toarray"):
        transformed = transformed.toarray()
    if transformed.shape[1] != len(transformed_names):
        raise AppError(
            422,
            f"Fitted preprocessing returned {transformed.shape[1]} values but {len(transformed_names)} feature names.",
        )
    return estimator, pd.DataFrame(transformed, columns=transformed_names, index=X.index)


def compute(model, X, n=200):
    if X.empty:
        raise AppError(422, "SHAP cannot explain an empty dataset.")
    Xs = X.sample(min(n, len(X)), random_state=0)
    explanation_model, explanation_data = _explanation_input(model, Xs)
    tree_estimators = getattr(explanation_model, "estimators_", [])
    if isinstance(tree_estimators, np.ndarray):
        tree_estimators = tree_estimators.ravel()
    tree_nodes = sum(getattr(estimator.tree_, "node_count", 0) for estimator in tree_estimators)
    approximate = tree_nodes > 100_000
    try:
        explainer = _explainer(explanation_model, explanation_data)
        if isinstance(explainer, shap.TreeExplainer):
            sv = explainer.shap_values(
                explanation_data,
                approximate=approximate,
                check_additivity=not approximate,
            )
        else:
            sv = explainer.shap_values(explanation_data)
    except Exception as e:
        original_features = list(X.columns)
        if explanation_model is not model:
            raise AppError(
                422,
                f"SHAP failed after applying the fitted pipeline preprocessing "
                f"({type(e).__name__}: {e}). Required input columns in training order: {original_features}",
            ) from e
        raise AppError(
            422,
            f"SHAP failed for {type(model).__name__} "
            f"({type(e).__name__}: {e}). Features: {original_features}",
        ) from e
    if isinstance(sv, list): sv = np.stack(sv, axis=-1)   # (n, f, classes)
    sv = np.asarray(sv)
    if sv.ndim not in (2, 3) or sv.shape[:2] != explanation_data.shape:
        raise AppError(
            422,
            f"SHAP returned an unsupported shape {sv.shape} for model input {explanation_data.shape}.",
        )
    method = "TreeSHAP (Saabas approximation)" if approximate else "SHAP"
    return explanation_data, sv, method
def global_importance(Xs, sv):
    a = np.abs(sv); a = a.mean(axis=(0, 2)) if a.ndim == 3 else a.mean(0)
    return sorted([{"feature": f, "value": float(v)} for f, v in zip(Xs.columns, a)], key=lambda r: -r["value"])
def local(model, Xs, sv, i):
    row = Xs.iloc[[i]]
    parts = _pipeline_parts(model)
    prediction_model = parts[1] if parts else model
    prediction_input = row.to_numpy() if parts else row
    if sv.ndim == 3:
        if not hasattr(prediction_model, "predict_proba"):
            raise AppError(422, "SHAP returned class contributions but the model has no class probabilities.")
        c = int(np.argmax(prediction_model.predict_proba(prediction_input)[0])); vals = sv[i, :, c]; pred = str(prediction_model.classes_[c])
    else:
        vals = sv[i]
        prediction = prediction_model.predict(prediction_input)[0]
        pred = str(prediction) if isinstance(prediction, (str, np.str_)) else round(float(prediction), 4)
    items = [{"feature": f, "feature_value": float(row.iloc[0][f]), "shap": float(v)} for f, v in zip(Xs.columns, vals)]
    return {"prediction": pred, "contributions": sorted(items, key=lambda r: r["shap"])}
