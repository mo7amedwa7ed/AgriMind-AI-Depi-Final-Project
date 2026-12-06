import { useState } from "react";
import { api } from "../api";
import { Card, Loader, ErrorBox, Select } from "../ui";

const numeric = (label, name, value, setValue, step = "any") => (
  <label className="text-sm text-brand-soft flex flex-col gap-1" key={name}>
    {label}
    <input type="number" step={step} value={value[name] ?? ""} onChange={e => setValue({ ...value, [name]: e.target.value === "" ? "" : Number(e.target.value) })}
      className="bg-bg border border-line rounded-lg px-3 py-2 text-green-50" />
  </label>
);

const text = (label, name, value, setValue) => (
  <label className="text-sm text-brand-soft flex flex-col gap-1" key={name}>
    {label}
    <input value={value[name] ?? ""} onChange={e => setValue({ ...value, [name]: e.target.value })}
      className="bg-bg border border-line rounded-lg px-3 py-2 text-green-50" />
  </label>
);

export default function Predictions({ task }) {
  if (task === "crop") return <Crop />;
  if (task === "irrigation") return <Irrigation />;
  return <Yield />;
}

function Result({ state }) {
  if (state.loading) return <Loader />;
  if (state.error) return <ErrorBox msg={state.error} />;
  if (!state.data) return null;
  return <Card title="Prediction">
    {state.data.prediction && <p className="text-2xl font-bold text-brand">{state.data.prediction}</p>}
    {state.data.tons_per_hectare !== undefined && <div className="grid sm:grid-cols-2 gap-3">
      <div className="bg-bg rounded-lg p-3"><div className="text-xs text-brand-soft">tons / hectare</div><b>{state.data.tons_per_hectare.toFixed(3)}</b></div>
      <div className="bg-bg rounded-lg p-3"><div className="text-xs text-brand-soft">tons / feddan</div><b>{state.data.tons_per_feddan.toFixed(3)}</b></div>
    </div>}
    {state.data.probabilities && <div className="mt-3 grid gap-2">{state.data.probabilities.map(p =>
      <div key={p.crop || p.level} className="flex justify-between border-t border-line py-1 text-sm"><span>{p.crop || p.level}</span><b>{((p.probability || 0) * 100).toFixed(1)}%</b></div>)}</div>}
  </Card>;
}

function usePredict(endpoint) {
  const [state, setState] = useState({});
  const run = async values => {
    setState({ loading: true });
    try { setState({ data: await api(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(values) }) }); }
    catch (e) { setState({ error: e.message }); }
  };
  return [state, run];
}

function Crop() {
  const [v, setV] = useState({ N: 90, P: 42, K: 43, temperature: 25, humidity: 80, ph: 6.5, rainfall: 200 });
  const [state, run] = usePredict("/crop/predict");
  return <div className="grid gap-4"><Card title="Crop recommendation inputs"><div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
    {numeric("Nitrogen (N)", "N", v, setV)}
    {numeric("Phosphorus (P)", "P", v, setV)}
    {numeric("Potassium (K)", "K", v, setV)}
    {numeric("Temperature (°C)", "temperature", v, setV)}
    {numeric("Humidity (%)", "humidity", v, setV)}
    {numeric("Soil pH", "ph", v, setV)}
    {numeric("Rainfall (mm)", "rainfall", v, setV)}
  </div><button onClick={() => run(v)} className="mt-4 bg-brand text-bg font-semibold px-4 py-2 rounded-lg">Recommend crop</button></Card><Result state={state} /></div>;
}

function Irrigation() {
  const [v, setV] = useState({
    Soil_Type: "Clay", Soil_pH: 6.5, Soil_Moisture: 30, Organic_Carbon: 1.2,
    Electrical_Conductivity: 1.0, Temperature_C: 25, Humidity: 60, Rainfall_mm: 50,
    Sunlight_Hours: 8, Wind_Speed_kmh: 12, Crop_Type: "Wheat", Crop_Growth_Stage: "Vegetative",
    Season: "Summer", Irrigation_Type: "Drip", Water_Source: "Groundwater",
    Field_Area_hectare: 2, Mulching_Used: "Yes", Previous_Irrigation_mm: 20, Region: "North",
  });
  const [state, run] = usePredict("/irrigation/predict");
  const fields = [
    ["Soil type", "Soil_Type"], ["Soil pH", "Soil_pH"], ["Soil moisture", "Soil_Moisture"],
    ["Organic carbon", "Organic_Carbon"], ["Electrical conductivity", "Electrical_Conductivity"],
    ["Temperature (°C)", "Temperature_C"], ["Humidity (%)", "Humidity"], ["Rainfall (mm)", "Rainfall_mm"],
    ["Sunlight hours", "Sunlight_Hours"], ["Wind speed (km/h)", "Wind_Speed_kmh"], ["Crop type", "Crop_Type"],
    ["Growth stage", "Crop_Growth_Stage"], ["Season", "Season"], ["Irrigation type", "Irrigation_Type"],
    ["Water source", "Water_Source"], ["Field area (ha)", "Field_Area_hectare"], ["Mulching used", "Mulching_Used"],
    ["Previous irrigation (mm)", "Previous_Irrigation_mm"], ["Region", "Region"],
  ];
  const numericNames = new Set(["Soil_pH","Soil_Moisture","Organic_Carbon","Electrical_Conductivity","Temperature_C","Humidity","Rainfall_mm","Sunlight_Hours","Wind_Speed_kmh","Field_Area_hectare","Previous_Irrigation_mm"]);
  return <div className="grid gap-4"><Card title="Irrigation prediction inputs"><div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
    {fields.map(([label, name]) => numericNames.has(name) ? numeric(label, name, v, setV) : text(label, name, v, setV))}
  </div><button onClick={() => run(v)} className="mt-4 bg-brand text-bg font-semibold px-4 py-2 rounded-lg">Predict irrigation need</button></Card><Result state={state} /></div>;
}

function Yield() {
  const [v, setV] = useState({
    soil_ph: 6.5, soil_moisture: 30, avg_temperature: 25, total_rainfall: 600,
    fertilizer_amount: 150, pesticide_usage: 5, sunlight_hours: 8,
    nitrogen_content: 1.5, phosphorus_content: 0.8, potassium_content: 1.2,
    irrigation_frequency: 3, month: 6, crop_type: "__baseline__", region: "__baseline__", season: "__baseline__",
  });
  const [state, run] = usePredict("/yield/predict");
  return <div className="grid gap-4"><Card title="Crop yield inputs"><div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
    {numeric("Soil pH", "soil_ph", v, setV)}
    {numeric("Soil moisture", "soil_moisture", v, setV)}
    {numeric("Average temperature", "avg_temperature", v, setV)}
    {numeric("Total rainfall", "total_rainfall", v, setV)}
    {numeric("Fertilizer amount", "fertilizer_amount", v, setV)}
    {numeric("Pesticide usage", "pesticide_usage", v, setV)}
    {numeric("Sunlight hours", "sunlight_hours", v, setV)}
    {numeric("Nitrogen content", "nitrogen_content", v, setV)}
    {numeric("Phosphorus content", "phosphorus_content", v, setV)}
    {numeric("Potassium content", "potassium_content", v, setV)}
    {numeric("Irrigation frequency", "irrigation_frequency", v, setV)}
    {numeric("Harvest month", "month", v, setV, "1")}
    <Select label="Crop type" value={v.crop_type} onChange={x => setV({ ...v, crop_type: x })} options={["__baseline__", "Corn", "Rice", "Soybean", "Wheat"]} />
    <Select label="Region" value={v.region} onChange={x => setV({ ...v, region: x })} options={["__baseline__", "East", "North", "South", "West"]} />
    <Select label="Season" value={v.season} onChange={x => setV({ ...v, season: x })} options={["__baseline__", "Spring", "Summer"]} />
  </div><button onClick={() => run(v)} className="mt-4 bg-brand text-bg font-semibold px-4 py-2 rounded-lg">Predict yield</button></Card><Result state={state} /></div>;
}
