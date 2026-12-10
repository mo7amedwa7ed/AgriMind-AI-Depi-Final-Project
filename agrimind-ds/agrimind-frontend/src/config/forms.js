
const num = (key, label, unit = "", min = 0, max, step = "any", hint) => ({
  key,
  label,
  unit,
  min,
  max,
  step,
  type: "number",
  hint,
});

const select = (key, label, options, hint) => ({
  key,
  label,
  options,
  type: "select",
  hint,
});

export const PREDICTORS = {
  crop: {
    id: "crop",
    title: "Crop Recommendation",
    short: "Find the crop best suited to your soil and climate.",
    path: "/crop",
    submitLabel: "Recommend crop",
    resultLabel: "Recommended crop",
    resultKeys: ["prediction"],
    explain: (value) =>
      `Based on the soil nutrients and climate values you entered, the model identified ${value} as the best match. Treat it as decision support and compare it with local agronomic advice.`,
    fields: [
      num("N", "Nitrogen (N)", "mg/kg", 0, 140, 1),
      num("P", "Phosphorus (P)", "mg/kg", 0, 145, 1),
      num("K", "Potassium (K)", "mg/kg", 0, 205, 1),
      num("temperature", "Temperature", "°C", 0, 50, 0.1),
      num("humidity", "Humidity", "%", 0, 100, 0.1),
      num("ph", "Soil pH", "", 0, 14, 0.1),
      num("rainfall", "Rainfall", "mm", 0, 400, 0.1),
    ],
  },

  irrigation: {
    id: "irrigation",
    title: "Irrigation Prediction",
    short: "Estimate the irrigation level from your soil, crop, and weather conditions.",
    path: "/irrigation",
    submitLabel: "Predict irrigation",
    resultLabel: "Irrigation prediction",
    resultKeys: ["prediction"],
    explain: (value) =>
      `The model predicts a ${value} irrigation level based on the field conditions you entered. Verify the estimate against actual field conditions before changing your irrigation schedule.`,
    fields: [
      select("Soil_Type", "Soil Type", [
        "Clay", "Loamy", "Sandy", "Silt",
      ]),

      num("Soil_pH", "Soil pH", "", 0, 14, 0.1),
      num("Soil_Moisture", "Soil Moisture", "%", 0, 100, 0.1),
      num("Organic_Carbon", "Organic Carbon", "%", 0, 100, 0.1),
      num("Electrical_Conductivity", "Electrical Conductivity", "dS/m", 0, 100, 0.01),
      num("Temperature_C", "Temperature", "°C", -10, 60, 0.1),
      num("Humidity", "Humidity", "%", 0, 100, 0.1),
      num("Rainfall_mm", "Rainfall", "mm", 0, 500, 0.1),
      num("Sunlight_Hours", "Sunlight Hours", "hours", 0, 24, 0.1),
      num("Wind_Speed_kmh", "Wind Speed", "km/h", 0, 200, 0.1),

      select("Crop_Type", "Crop Type", [
        "Cotton", "Maize", "Potato", "Rice", "Sugarcane", "Wheat",
      ]),

      select("Crop_Growth_Stage", "Crop Growth Stage", [
        "Flowering", "Harvest", "Sowing", "Vegetative",
      ]),

      select("Season", "Season", [
        "Kharif", "Rabi", "Zaid",
      ]),

      select("Irrigation_Type", "Irrigation Type", [
        "Canal", "Drip", "Rainfed", "Sprinkler",
      ]),

      select("Water_Source", "Water Source", [
        "Groundwater", "Rainwater", "Reservoir", "River",
      ]),

      num("Field_Area_hectare", "Field Area", "hectare", 0, 100000, 0.01),

      select("Mulching_Used", "Mulching Used", [
        "No", "Yes",
      ]),

      num("Previous_Irrigation_mm", "Previous Irrigation", "mm", 0, 1000, 0.1),

      select("Region", "Region", [
        "Central", "East", "North", "South", "West",
      ]),
    ],
  },

  yield: {
    id: "yield",
    title: "Yield Prediction",
    short: "Forecast expected crop yield from soil, weather, and farming conditions.",
    path: "/yield",
    submitLabel: "Predict yield",
    resultLabel: "Predicted yield (tons/hectare)",
    resultKeys: ["tons_per_hectare"],
    explain: (value) =>
      `The model estimates a yield of ${Number(value).toFixed(2)} tons per hectare. This is a planning estimate, not a guarantee of actual harvest.`,
    fields: [
      num("soil_ph", "Soil pH", "", 0, 14, 0.1),
      num("soil_moisture", "Soil Moisture", "%", 0, 100, 0.1),
      num("avg_temperature", "Average Temperature", "°C", -10, 60, 0.1),
      num("total_rainfall", "Total Rainfall", "mm", 0, 3000, 0.1),
      num("fertilizer_amount", "Fertilizer Amount", "kg/ha", 0, 10000, 0.1),
      num("pesticide_usage", "Pesticide Usage", "kg/ha", 0, 10000, 0.1),
      num("sunlight_hours", "Sunlight Hours", "hours/day", 0, 24, 0.1),
      num("nitrogen_content", "Nitrogen Content", "mg/kg", 0, 10000, 0.1),
      num("phosphorus_content", "Phosphorus Content", "mg/kg", 0, 10000, 0.1),
      num("potassium_content", "Potassium Content", "mg/kg", 0, 10000, 0.1),
      num("irrigation_frequency", "Irrigation Frequency", "times", 0, 365, 1),
      num("month", "Month", "", 1, 12, 1),

      select("crop_type", "Crop Type", [
        "__baseline__", "Corn", "Rice", "Soybean", "Wheat",
      ]),

      select("region", "Region", [
        "__baseline__", "East", "North", "South", "West",
      ]),

      select("season", "Season", [
        "__baseline__", "Spring", "Summer",
      ]),
    ],
  },
};

const SAMPLE_DEFAULTS = {
  crop: {
    N: 90,
    P: 42,
    K: 43,
    temperature: 25,
    humidity: 80,
    ph: 6.5,
    rainfall: 200,
  },

  irrigation: {
    Soil_Type: "Loamy",
    Soil_pH: 6.5,
    Soil_Moisture: 50,
    Organic_Carbon: 1.5,
    Electrical_Conductivity: 0.5,
    Temperature_C: 25,
    Humidity: 60,
    Rainfall_mm: 10,
    Sunlight_Hours: 7,
    Wind_Speed_kmh: 10,
    Crop_Type: "Wheat",
    Crop_Growth_Stage: "Vegetative",
    Season: "Rabi",
    Irrigation_Type: "Drip",
    Water_Source: "Groundwater",
    Field_Area_hectare: 1,
    Mulching_Used: "No",
    Previous_Irrigation_mm: 5,
    Region: "Central",
  },

  yield: {
    soil_ph: 6.5,
    soil_moisture: 50,
    avg_temperature: 25,
    total_rainfall: 800,
    fertilizer_amount: 100,
    pesticide_usage: 5,
    sunlight_hours: 7,
    nitrogen_content: 80,
    phosphorus_content: 40,
    potassium_content: 40,
    irrigation_frequency: 5,
    month: 6,
    crop_type: "__baseline__",
    region: "__baseline__",
    season: "__baseline__",
  },
};

Object.entries(SAMPLE_DEFAULTS).forEach(([id, defaults]) => {
  PREDICTORS[id].fields.forEach((field) => {
    if (defaults[field.key] !== undefined) {
      field.defaultValue = defaults[field.key];
    }
  });
});

export function getDefaultValues(config) {
  return Object.fromEntries(
    config.fields.map((field) => [
      field.key,
      field.defaultValue !== undefined ? String(field.defaultValue) : "",
    ])
  );
}

export function buildPayload(config, values) {
  const body = {};

  config.fields.forEach((field) => {
    body[field.key] =
      field.type === "select" ? values[field.key] : Number(values[field.key]);
  });

  return body;
}

export function readResult(config, data) {
  if (data === null || data === undefined) {
    return { value: null, unit: null };
  }

  if (typeof data !== "object") {
    return { value: data, unit: null };
  }

  const key = config.resultKeys.find(
    (resultKey) => data[resultKey] !== undefined && data[resultKey] !== null
  );

  if (!key) {
    return { value: null, unit: null };
  }

  return { value: data[key], unit: null };
}
