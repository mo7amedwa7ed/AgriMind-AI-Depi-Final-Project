import pandas as pd
from scipy import stats
def normality(X, n=5000):
    rows = []
    for c in X:
        s = X[c].sample(min(n, len(X)), random_state=0)
        p = stats.shapiro(s).pvalue
        rows.append((c, p, "normal" if p > .05 else "not normal"))
    return pd.DataFrame(rows, columns=["feature", "shapiro_p", "verdict"]).set_index("feature")
def feature_tests(X, y, kind):
    """clf: ANOVA + Kruskal-Wallis across classes (+ eta^2). reg: Pearson + Spearman. Bonferroni-adjusted."""
    rows = []
    for c in X:
        if kind == "clf":
            g = [X.loc[y == k, c] for k in y.unique()]
            F, p = stats.f_oneway(*g); kp = stats.kruskal(*g).pvalue
            gm = X[c].mean(); ssb = sum(len(a)*(a.mean()-gm)**2 for a in g); sst = ((X[c]-gm)**2).sum()
            rows.append((c, F, p, kp, ssb/sst))
        else:
            r, p = stats.pearsonr(X[c], y); rho, sp = stats.spearmanr(X[c], y)
            rows.append((c, r, p, sp, rho))
    cols = ["feature", "F", "p_value", "kruskal_p", "eta_sq"] if kind == "clf" else ["feature", "pearson_r", "p_value", "spearman_p", "spearman_rho"]
    d = pd.DataFrame(rows, columns=cols).set_index("feature")
    d["p_bonferroni"] = (d.p_value * len(d)).clip(upper=1)
    d["significant"] = d.p_bonferroni < .05
    return d.sort_values("p_value")
