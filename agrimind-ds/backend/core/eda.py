import numpy as np, pandas as pd
def describe(X): return X.describe().T.assign(skew=X.skew(), kurtosis=X.kurt())
def outliers(X):
    q1, q3 = X.quantile(.25), X.quantile(.75); iqr = q3 - q1
    m = (X < q1 - 1.5*iqr) | (X > q3 + 1.5*iqr)
    return pd.DataFrame({"n_outliers": m.sum(), "pct": (m.mean()*100).round(2)})
def histogram(s, bins):
    c, e = np.histogram(s, bins=bins)
    return [{"range": f"{e[i]:.2f}", "count": int(c[i])} for i in range(len(c))]
def boxstats(s):
    q = s.quantile([0, .25, .5, .75, 1]).round(3).tolist()
    return dict(zip(["min", "q1", "median", "q3", "max"], q))
def insights(X, y, kind, thr=.7):
    """Rule-based insights computed from the data (no hardcoded claims)."""
    out, c = [], X.corr().abs()
    for i, a in enumerate(c.columns):
        for b in c.columns[i+1:]:
            if c.loc[a, b] >= thr: out.append(f"High correlation between {a} and {b} (|r|={c.loc[a,b]:.2f}): possible redundancy.")
    for col, s in X.skew().items():
        if abs(s) > 1: out.append(f"{col} is skewed (skew={s:.2f}): consider a log transform.")
    o = outliers(X)
    for col, r in o[o.pct > 5].iterrows(): out.append(f"{col} has {r.pct}% IQR outliers.")
    if kind == "clf":
        p = y.value_counts(normalize=True)
        if p.max() > .6: out.append(f"Class imbalance: '{p.idxmax()}' is {p.max():.0%} of samples.")
    return out or ["No notable issues detected by the rule set."]
