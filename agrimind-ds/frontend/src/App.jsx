import { useState } from "react";
import { useApi } from "./api";
import { Async, Select } from "./ui";
import EDA from "./pages/EDA";
import Stats from "./pages/Stats";
import Features from "./pages/Features";
import Compare from "./pages/Compare";
import Explain from "./pages/Explain";
import Predictions from "./pages/Predictions";
const PAGES = {
  Predictions: Predictions,
  EDA: EDA,
  Statistics: Stats,
  "Feature Engineering": Features,
  "Model Comparison": Compare,
  Explainability: Explain,
};
export default function App() {
  const t = useApi("/tasks");
  const [page, setPage] = useState("EDA");
  const [slug, setSlug] = useState(null);
  const Page = PAGES[page];
  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      <aside className="md:w-60 bg-panel border-b md:border-b-0 md:border-r border-line p-4 flex md:flex-col gap-3 md:gap-6 flex-wrap">
        <h1 className="text-xl font-bold text-brand">🌱 AgriMind AI</h1>
        <Async s={t}>
          {(tasks) => {
            const cur = slug || tasks[0].slug;
            return (
              <>
                <Select
                  label="System"
                  value={cur}
                  onChange={setSlug}
                  options={tasks.map((x) => x.slug)}
                />
                <nav className="flex md:flex-col gap-1 flex-wrap">
                  {Object.keys(PAGES).map((p) => (
                    <button
                      key={p}
                      onClick={() => setPage(p)}
                      className={`text-left px-3 py-2 rounded-lg text-sm ${p === page ? "bg-brand text-bg font-semibold" : "hover:bg-line"}`}
                    >
                      {p}
                    </button>
                  ))}
                </nav>
              </>
            );
          }}
        </Async>
      </aside>
      <main className="flex-1 p-4 md:p-6 min-w-0">
        <Async s={t}>
          {(tasks) => {
            const m = tasks.find((x) => x.slug === (slug || tasks[0].slug));
            return (
              <>
                <h2 className="text-2xl font-bold mb-1">{page}</h2>
                <p className="text-brand-soft text-sm mb-4">
                  {m.name} ·{" "}
                  {m.kind === "clf" ? "classification" : "regression"}
                </p>
                <Page key={m.slug + page} task={m.slug} meta={m} />
              </>
            );
          }}
        </Async>
      </main>
    </div>
  );
}
