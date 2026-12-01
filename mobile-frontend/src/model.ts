export type Section = "biomarker" | "activity" | "sleep";
export type Factor = {
  name: string;
  value: number;
  impact_years: number;
  source?: Section | null;
};
export type Prediction = {
  chronological_age: number;
  predicted_biological_age: number;
  gap: number;
  factors: Factor[];
  other_years: number;
  raw_prediction: number;
  missing_inputs: string[];
};
export type Recommendation = {
  title: string;
  detail: string;
  frequency: string;
};
export type Analysis = {
  prediction: Prediction;
  explanation: string;
  recommendations: Recommendation[];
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
  unit?: string;
  group?: "basic" | "more";
};
export const fields: Record<Section, Field[]> = {
  biomarker: [
    {
      key: "sex",
      label: "Sex used by the model",
      min: 1,
      max: 2,
      unit: "",
      group: "basic",
      choices: ["Male", "Female"],
    },
    {
      key: "bmi",
      label: "BMI",
      min: 10,
      max: 80,
      unit: "kg/m²",
      group: "basic",
    },
    {
      key: "waist_cm",
      label: "Waist circumference",
      min: 40,
      max: 200,
      unit: "cm",
      group: "basic",
    },
    {
      key: "systolic_bp",
      label: "Blood pressure (top number)",
      min: 60,
      max: 260,
      unit: "mmHg",
      group: "basic",
    },
    {
      key: "diastolic_bp",
      label: "Blood pressure (bottom number)",
      min: 0,
      max: 160,
      unit: "mmHg",
      group: "basic",
    },
    {
      key: "glucose",
      label: "Blood glucose",
      min: 20,
      max: 800,
      unit: "mg/dL",
      group: "basic",
    },
    {
      key: "hba1c",
      label: "HbA1c",
      min: 3,
      max: 20,
      unit: "%",
      group: "basic",
    },
    {
      key: "hdl",
      label: "HDL cholesterol",
      min: 5,
      max: 200,
      unit: "mg/dL",
      group: "basic",
    },
    {
      key: "bun",
      label: "BUN (kidney)",
      min: 1,
      max: 150,
      unit: "mg/dL",
      group: "basic",
    },
    {
      key: "pulse",
      label: "Resting pulse",
      min: 30,
      max: 200,
      unit: "beats per minute",
      group: "more",
    },
    {
      key: "creatinine",
      label: "Creatinine (kidney)",
      min: 0.1,
      max: 20,
      unit: "mg/dL",
      group: "more",
    },
    {
      key: "sodium",
      label: "Sodium",
      min: 100,
      max: 180,
      unit: "mmol/L",
      group: "more",
    },
    {
      key: "potassium",
      label: "Potassium",
      min: 1.5,
      max: 9,
      unit: "mmol/L",
      group: "more",
    },
    {
      key: "chloride",
      label: "Chloride",
      min: 70,
      max: 140,
      unit: "mmol/L",
      group: "more",
    },
    {
      key: "bicarbonate",
      label: "Bicarbonate",
      min: 5,
      max: 50,
      unit: "mmol/L",
      group: "more",
    },
    {
      key: "calcium",
      label: "Calcium",
      min: 4,
      max: 16,
      unit: "mg/dL",
      group: "more",
    },
    {
      key: "albumin",
      label: "Albumin",
      min: 1,
      max: 7,
      unit: "g/dL",
      group: "more",
    },
    {
      key: "total_protein",
      label: "Total protein",
      min: 3,
      max: 12,
      unit: "g/dL",
      group: "more",
    },
    {
      key: "globulin",
      label: "Globulin",
      min: 0.5,
      max: 8,
      unit: "g/dL",
      group: "more",
    },
    {
      key: "alt",
      label: "ALT (liver)",
      min: 1,
      max: 2000,
      unit: "U/L",
      group: "more",
    },
    {
      key: "ast",
      label: "AST (liver)",
      min: 1,
      max: 2000,
      unit: "U/L",
      group: "more",
    },
    {
      key: "alk_phos",
      label: "Alkaline phosphatase",
      min: 5,
      max: 1500,
      unit: "U/L",
      group: "more",
    },
    {
      key: "bilirubin",
      label: "Bilirubin",
      min: 0,
      max: 30,
      unit: "mg/dL",
      group: "more",
    },
    {
      key: "total_cholesterol",
      label: "Total cholesterol",
      min: 50,
      max: 700,
      unit: "mg/dL",
      group: "more",
    },
    {
      key: "triglycerides",
      label: "Triglycerides",
      min: 10,
      max: 5000,
      unit: "mg/dL",
      group: "more",
    },
    {
      key: "wbc",
      label: "White blood cells",
      min: 0.5,
      max: 100,
      unit: "1000 cells/µL",
      group: "more",
    },
    {
      key: "lymphocytes_pct",
      label: "Lymphocytes %",
      min: 0,
      max: 100,
      unit: "%",
      group: "more",
    },
    {
      key: "monocytes_pct",
      label: "Monocytes %",
      min: 0,
      max: 100,
      unit: "%",
      group: "more",
    },
    {
      key: "neutrophils_pct",
      label: "Neutrophils %",
      min: 0,
      max: 100,
      unit: "%",
      group: "more",
    },
    {
      key: "eosinophils_pct",
      label: "Eosinophils %",
      min: 0,
      max: 100,
      unit: "%",
      group: "more",
    },
    {
      key: "basophils_pct",
      label: "Basophils %",
      min: 0,
      max: 100,
      unit: "%",
      group: "more",
    },
    {
      key: "rbc",
      label: "Red blood cells",
      min: 1,
      max: 10,
      unit: "million cells/µL",
      group: "more",
    },
    {
      key: "hemoglobin",
      label: "Hemoglobin",
      min: 3,
      max: 25,
      unit: "g/dL",
      group: "more",
    },
    {
      key: "hematocrit",
      label: "Hematocrit",
      min: 10,
      max: 75,
      unit: "%",
      group: "more",
    },
    {
      key: "mcv",
      label: "Red cell size (MCV)",
      min: 50,
      max: 130,
      unit: "fL",
      group: "more",
    },
    { key: "mch", label: "MCH", min: 10, max: 50, unit: "pg", group: "more" },
    {
      key: "mchc",
      label: "MCHC",
      min: 20,
      max: 45,
      unit: "g/dL",
      group: "more",
    },
    {
      key: "rdw",
      label: "Red cell size variation (RDW)",
      min: 8,
      max: 30,
      unit: "%",
      group: "more",
    },
    {
      key: "platelets",
      label: "Platelets",
      min: 10,
      max: 1500,
      unit: "1000 cells/µL",
      group: "more",
    },
    {
      key: "mpv",
      label: "Mean platelet volume",
      min: 4,
      max: 20,
      unit: "fL",
      group: "more",
    },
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
      if (section === "biomarker" && !raw.trim()) continue;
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
    if (section === "biomarker" && !Object.keys(values).length)
      throw new Error("Enter at least one biomarker value.");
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
  age: 45,
  biomarker: {
    sex: 1,
    bmi: 28.5,
    waist_cm: 98,
    systolic_bp: 128,
    diastolic_bp: 82,
    glucose: 100,
  },
  sleep: {
    mean_sleep_min: 470,
    min_sleep_min: 380,
    max_sleep_min: 560,
    std_sleep_min: 80,
  },
  activity: {
    avg_daily_activity: 9.2,
    activity_variability: 1.4,
    avg_active_minutes: 30,
  },
};
// Illustrative fixture for UI review only. Never returned by the API client.
export const demoAnalysis: Analysis = {
  prediction: {
    chronological_age: 45,
    predicted_biological_age: 50.1,
    gap: 5.1,
    factors: [
      {
        name: "systolic blood pressure",
        value: 128,
        impact_years: 2.67,
        source: "biomarker",
      },
      {
        name: "waist circumference",
        value: 98,
        impact_years: 1.45,
        source: "biomarker",
      },
      {
        name: "blood glucose",
        value: 100,
        impact_years: 1.4,
        source: "biomarker",
      },
      {
        name: "average daily movement",
        value: 9.2,
        impact_years: -1.09,
        source: "activity",
      },
      {
        name: "shortest night",
        value: 380,
        impact_years: 0.26,
        source: "sleep",
      },
    ],
    other_years: 0.41,
    raw_prediction: 51,
    missing_inputs: ["hba1c", "bun", "hdl"],
  },
  explanation:
    "Example estimate: these measurements are associated with a biological age above your chronological age. Contributions are model associations, not diagnoses.",
  recommendations: [
    {
      title: "10 minute walk",
      detail: "Regular walking is linked to healthier blood pressure.",
      frequency: "daily",
    },
    {
      title: "Walk after meals",
      detail:
        "A short walk after meals is linked to healthier waist size and weight.",
      frequency: "daily",
    },
    {
      title: "Swap a sugary drink for water",
      detail:
        "Cutting back on sugary drinks is linked to steadier blood sugar.",
      frequency: "daily",
    },
  ],
};
export function fieldLabel(field: Field) {
  return field.unit ? `${field.label} (${field.unit})` : field.label;
}
export function missingLabel(key: string) {
  return key === "activity"
    ? "Activity data"
    : key === "sleep"
      ? "Sleep data"
      : key === "biomarker"
        ? "Biomarker data"
        : (fields.biomarker.find((f) => f.key === key)?.label ?? key);
}
export function requestToDraft(request: RequestData): Draft {
  return Object.fromEntries(
    Object.values(request)
      .filter((v) => typeof v === "object")
      .flatMap((v) => Object.entries(v))
      .map(([k, v]) => [k, String(v)]),
  );
}
