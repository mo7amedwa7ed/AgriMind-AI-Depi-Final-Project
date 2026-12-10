import { Link, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import Dashboard from "./pages/Dashboard";
import PredictionPage from "./pages/PredictionPage";
import Insights from "./pages/Insights";
import { EmptyState } from "./components/UI";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="crop" element={<PredictionPage name="crop" />} />
        <Route path="irrigation" element={<PredictionPage name="irrigation" />} />
        <Route path="yield" element={<PredictionPage name="yield" />} />
        <Route path="insights" element={<Insights />} />
        <Route path="*" element={<EmptyState title="Page not found"><Link to="/">Back to the dashboard</Link></EmptyState>} />
      </Route>
    </Routes>
  );
}
