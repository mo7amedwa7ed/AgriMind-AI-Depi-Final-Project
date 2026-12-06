import { useApi } from "../api"; import { Async, Card, Table } from "../ui";
export default function Stats({ task }) {
  const s = useApi(`/${task}/stats`);
  return (<Async s={s}>{d => (<div className="grid gap-4">
    <Card title="Hypothesis tests: feature vs target"><p className="text-xs text-brand-soft mb-2">{d.kind === "clf" ? "ANOVA & Kruskal-Wallis across classes (eta² = effect size)." : "Pearson & Spearman correlation with the target."} Bonferroni-adjusted; significant at α = 0.05.</p><Table rows={d.tests} /></Card>
    <Card title="Normality (Shapiro-Wilk)"><Table rows={d.normality} /></Card></div>)}</Async>);
}
