export type Section = "biomarker" | "activity" | "sleep";
export type Prediction = {
  chronological_age: number;
  predicted_biological_age: number;
  gap: number;
  other_years: number;
  factors: {
    name: string;
    value: number;
    impact_years: number;
    source?: string;
  }[];
  model_predictions: Record<string, number>;
  weights_used: Record<string, number>;
};
export type RequestData = { age: number } & Partial<
  Record<Section, Record<string, number>>
>;
export type Field = {
  key: string;
  label: string;
  min: number;
  max?: number;
  choices?: readonly string[];
};
export const fields: Record<Section, Field[]> = {
  biomarker: [
    {
      key: "sex",
      label: "Sex used by the model",
      min: 1,
      max: 2,
      choices: ["Male", "Female"],
    },
    {
      key: "vigorous_work",
      label: "Vigorous work activity",
      min: 1,
      max: 2,
      choices: ["Yes", "No"],
    },
    { key: "bmi", label: "BMI (kg/m²)", min: 10, max: 80 },
    {
      key: "fasting_glucose",
      label: "Fasting glucose (mg/dL)",
      min: 30,
      max: 600,
    },
    {
      key: "diabetes",
      label: "Diabetes diagnosis",
      min: 1,
      max: 3,
      choices: ["Yes", "No", "Borderline"],
    },
    { key: "glucose_2hr", label: "2-hour glucose (mg/dL)", min: 30, max: 700 },
    { key: "insulin", label: "Insulin (µU/mL)", min: 0, max: 300 },
  ],
  activity: [
    {
      key: "avg_daily_activity",
      label: "Daily activity (MIMS / valid minute)",
      min: 0,
    },
    {
      key: "activity_variability",
      label: "Activity variability (standard deviation)",
      min: 0,
    },
    {
      key: "avg_active_minutes",
      label: "Active minutes per day",
      min: 0,
      max: 1440,
    },
  ],
  sleep: [
    {
      key: "mean_sleep_min",
      label: "Average sleep (minutes)",
      min: 0,
      max: 1440,
    },
    {
      key: "min_sleep_min",
      label: "Shortest sleep (minutes)",
      min: 0,
      max: 1440,
    },
    {
      key: "max_sleep_min",
      label: "Longest sleep (minutes)",
      min: 0,
      max: 1440,
    },
    {
      key: "std_sleep_min",
      label: "Sleep variability (minutes)",
      min: 0,
      max: 1440,
    },
  ],
};
export type Draft = Record<string, string>;
export function buildRequest(
  age: string,
  enabled: Section[],
  draft: Draft,
): RequestData {
  const n = Number(age);
  if (!age.trim() || !Number.isInteger(n) || n < 18 || n > 80)
    throw new Error("Enter a whole-number age from 18 to 80.");
  if (!enabled.length) throw new Error("Select at least one data section.");
  const request: RequestData = { age: n };
  for (const section of enabled) {
    const values: Record<string, number> = {};
    for (const field of fields[section]) {
      const raw = draft[field.key] ?? "";
      const value = Number(raw);
      if (
        !raw.trim() ||
        !Number.isFinite(value) ||
        value < field.min ||
        (field.max !== undefined && value > field.max) ||
        (field.choices && !Number.isInteger(value))
      ) {
        throw new Error(
          `${field.label}: enter ${field.max === undefined ? `a value of at least ${field.min}` : `a value from ${field.min} to ${field.max}`}.`,
        );
      }
      values[field.key] = value;
    }
    request[section] = values;
  }
  const s = request.sleep;
  if (
    s &&
    (s.min_sleep_min > s.mean_sleep_min || s.mean_sleep_min > s.max_sleep_min)
  )
    throw new Error(
      "Average sleep must be between shortest and longest sleep.",
    );
  return request;
}
export function gapLabel(gap: number) {
  if (gap === 0) return "Matches your chronological age";
  return `${Math.abs(gap).toFixed(1)} years ${gap < 0 ? "younger" : "older"} than your actual age`;
}
export const demoRequest: RequestData = {
  age: 35,
  biomarker: {
    sex: 2,
    vigorous_work: 2,
    bmi: 23.8,
    fasting_glucose: 92,
    diabetes: 2,
    glucose_2hr: 110,
    insulin: 8,
  },
  activity: {
    avg_daily_activity: 14.5,
    activity_variability: 3.2,
    avg_active_minutes: 40,
  },
  sleep: {
    mean_sleep_min: 470,
    min_sleep_min: 400,
    max_sleep_min: 560,
    std_sleep_min: 55,
  },
};
// Illustrative fixture for UI review only. Never returned by the API client.
export const demoPrediction: Prediction = {
  chronological_age: 35,
  predicted_biological_age: 32,
  gap: -3,
  other_years: -0.5,
  factors: [
    {
      name: "Fasting glucose",
      value: 92,
      impact_years: -1.5,
      source: "biomarker",
    },
    {
      name: "Daily activity",
      value: 14.5,
      impact_years: -1,
      source: "activity",
    },
  ],
  model_predictions: { biomarker: 38, activity: 42, sleep: 47 },
  weights_used: { biomarker: 0.7, activity: 0.3, sleep: 0 },
};
export function requestToDraft(request: RequestData): Draft {
  return Object.fromEntries(
    Object.values(request)
      .filter((v) => typeof v === "object")
      .flatMap((v) => Object.entries(v))
      .map(([k, v]) => [k, String(v)]),
  );
}
