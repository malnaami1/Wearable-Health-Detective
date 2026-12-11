import type { Theme } from "./theme";
import type { Factor, Prediction, Recommendation, RequestData } from "./model";
import { fields } from "./model.ts";

export type MetricKey =
  | "sleep"
  | "activity"
  | "body"
  | "pressure"
  | "sugar"
  | "labs";
export type IconName =
  | "moon"
  | "walk"
  | "body"
  | "heart"
  | "water"
  | "flask"
  | "leaf"
  | "nutrition"
  | "sparkles";
export type Accent = "purple" | "orange" | "pink" | "blue" | "teal" | "gold";

export type Metric = {
  key: MetricKey;
  label: string;
  icon: IconName;
  accent: Accent;
  /** True when the user has entered at least one value for this circle. */
  has: boolean;
  /** Big number shown in the circle, "—" when there is no data. */
  value: string;
  unit: string;
  /** One line under the title on the detail page. */
  summary: string;
  rows: { label: string; value: string }[];
  /** Model factors that belong to this circle. */
  factors: Factor[];
  about: string;
  /** Words that tie a recommendation to this circle (see suggestionsFor). */
  keywords: string[];
  /** General tips shown when no personalised suggestion matches. */
  tips: string[];
};

export const METRIC_ORDER: MetricKey[] = [
  "sleep",
  "activity",
  "body",
  "pressure",
  "sugar",
  "labs",
];

const BODY = ["bmi", "waist_cm"];
const PRESSURE = ["systolic_bp", "diastolic_bp", "pulse"];
const SUGAR = ["glucose", "hba1c"];

const fmt = (n: number, d = 1) =>
  Number.isInteger(n) ? String(n) : n.toFixed(d).replace(/\.0+$/, "");
const hours = (min: number) => `${(min / 60).toFixed(1)} h`;

function biomarkerRows(data: RequestData | null, keys: string[]) {
  const b = data?.biomarker ?? {};
  return keys
    .filter((k) => b[k] !== undefined)
    .map((k) => {
      const f = fields.biomarker.find((x) => x.key === k);
      const v = b[k];
      return {
        label: f?.label ?? k,
        value: `${f?.choices ? f.choices[v - 1] : fmt(v, 2)}${f?.unit ? ` ${f.unit}` : ""}`,
      };
    });
}

/** Which circle a model factor belongs to, from its source and display name. */
export function factorMetric(f: Factor): MetricKey {
  if (f.source === "sleep") return "sleep";
  if (f.source === "activity") return "activity";
  const n = f.name.toLowerCase();
  if (n.includes("bmi") || n.includes("waist")) return "body";
  if (n.includes("blood pressure") || n.includes("pulse")) return "pressure";
  if (n.includes("glucose") || n.includes("hba1c")) return "sugar";
  return "labs";
}

export function buildMetrics(
  data: RequestData | null,
  prediction: Prediction | null,
): Metric[] {
  const b = data?.biomarker ?? {};
  const sl = data?.sleep;
  const ac = data?.activity;
  const factors = (key: MetricKey) =>
    (prediction?.factors ?? []).filter((f) => factorMetric(f) === key);
  const labKeys = fields.biomarker
    .map((f) => f.key)
    .filter(
      (k) =>
        k !== "sex" &&
        ![...BODY, ...PRESSURE, ...SUGAR].includes(k) &&
        b[k] !== undefined,
    );

  const pressure =
    b.systolic_bp !== undefined && b.diastolic_bp !== undefined
      ? `${fmt(b.systolic_bp)}/${fmt(b.diastolic_bp)}`
      : b.systolic_bp !== undefined
        ? fmt(b.systolic_bp)
        : b.diastolic_bp !== undefined
          ? fmt(b.diastolic_bp)
          : b.pulse !== undefined
            ? fmt(b.pulse)
            : "—";
  const pressureUnit =
    b.systolic_bp === undefined &&
    b.diastolic_bp === undefined &&
    b.pulse !== undefined
      ? "beats / min"
      : "mmHg";

  const metrics: Metric[] = [
    {
      key: "sleep",
      label: "Sleep",
      icon: "moon",
      accent: "purple",
      has: !!sl,
      value: sl ? (sl.mean_sleep_min / 60).toFixed(1) : "—",
      unit: "hours / night",
      summary: sl
        ? `Shortest ${hours(sl.min_sleep_min)}, longest ${hours(sl.max_sleep_min)}`
        : "No sleep summary entered yet",
      rows: sl
        ? [
            { label: "Average night", value: hours(sl.mean_sleep_min) },
            { label: "Shortest night", value: hours(sl.min_sleep_min) },
            { label: "Longest night", value: hours(sl.max_sleep_min) },
            {
              label: "Night-to-night variation",
              value: `${fmt(sl.std_sleep_min, 0)} min`,
            },
          ]
        : [],
      factors: factors("sleep"),
      about:
        "Sleep is summarised over at least four nights: the average, the shortest and longest night, and how much they vary.",
      keywords: ["sleep", "bedtime", "wind down"],
      tips: [
        "Keep a regular bedtime and wake time, including weekends.",
        "Dim screens and bright lights for the hour before bed.",
        "Keep the bedroom cool, dark and quiet.",
      ],
    },
    {
      key: "activity",
      label: "Activity",
      icon: "walk",
      accent: "orange",
      has: !!ac,
      value: ac ? fmt(ac.avg_active_minutes, 0) : "—",
      unit: "active min / day",
      summary: ac
        ? `${fmt(ac.avg_daily_activity, 1)} MIMS per valid minute on average`
        : "No activity summary entered yet",
      rows: ac
        ? [
            {
              label: "Active minutes per day",
              value: `${fmt(ac.avg_active_minutes, 0)} min`,
            },
            {
              label: "Average daily movement",
              value: `${fmt(ac.avg_daily_activity, 2)} MIMS / min`,
            },
            {
              label: "Day-to-day variation",
              value: fmt(ac.activity_variability, 2),
            },
          ]
        : [],
      factors: factors("activity"),
      about:
        "Movement comes from a wrist accelerometer summary in MIMS units (a measure of motion per minute worn), plus your reported active minutes.",
      keywords: ["movement", "slower aging", "daily walk", "activity"],
      tips: [
        "Take short walks during the day instead of one long session.",
        "Stand up and move for a few minutes every hour you sit.",
        "Pick an activity you enjoy so it is easy to repeat.",
      ],
    },
    {
      key: "body",
      label: "Body",
      icon: "body",
      accent: "pink",
      has: b.bmi !== undefined || b.waist_cm !== undefined,
      value:
        b.bmi !== undefined
          ? fmt(b.bmi, 1)
          : b.waist_cm !== undefined
            ? fmt(b.waist_cm, 0)
            : "—",
      unit: b.bmi !== undefined ? "BMI" : "cm waist",
      summary:
        b.bmi !== undefined || b.waist_cm !== undefined
          ? "Body measurements you entered"
          : "No body measurements entered yet",
      rows: biomarkerRows(data, BODY),
      factors: factors("body"),
      about:
        "BMI and waist size describe body composition. In the model they are associations with age, not a verdict on your health.",
      keywords: ["waist", "weight"],
      tips: [
        "Walk for ten minutes after a meal.",
        "Add vegetables to one meal a day.",
        "Choose water over sugary drinks when you can.",
      ],
    },
    {
      key: "pressure",
      label: "Pressure",
      icon: "heart",
      accent: "blue",
      has: PRESSURE.some((k) => b[k] !== undefined),
      value: pressure,
      unit: pressureUnit,
      summary: PRESSURE.some((k) => b[k] !== undefined)
        ? "Blood pressure and pulse you entered"
        : "No blood pressure entered yet",
      rows: biomarkerRows(data, PRESSURE),
      factors: factors("pressure"),
      about:
        "Blood pressure is the force of blood against artery walls: the top number when the heart beats, the bottom number between beats.",
      keywords: ["blood pressure"],
      tips: [
        "Regular walking is linked to healthier blood pressure.",
        "Cutting back on salty processed food can help.",
        "Measure at the same time of day, seated and rested.",
      ],
    },
    {
      key: "sugar",
      label: "Sugar",
      icon: "water",
      accent: "teal",
      has: SUGAR.some((k) => b[k] !== undefined),
      value:
        b.glucose !== undefined
          ? fmt(b.glucose, 0)
          : b.hba1c !== undefined
            ? fmt(b.hba1c, 1)
            : "—",
      unit: b.glucose !== undefined ? "mg/dL glucose" : "% HbA1c",
      summary: SUGAR.some((k) => b[k] !== undefined)
        ? "Glucose and HbA1c you entered"
        : "No blood sugar values entered yet",
      rows: biomarkerRows(data, SUGAR),
      factors: factors("sugar"),
      about:
        "Glucose is your blood sugar at one moment; HbA1c reflects the average over about three months.",
      keywords: ["blood sugar", "sugary", "glucose"],
      tips: [
        "Swap one sugary drink a day for water.",
        "Pair carbohydrates with protein or fibre.",
        "A short walk after meals is linked to steadier blood sugar.",
      ],
    },
    {
      key: "labs",
      label: "Other labs",
      icon: "flask",
      accent: "gold",
      has: labKeys.length > 0,
      value: labKeys.length ? String(labKeys.length) : "—",
      unit: labKeys.length === 1 ? "lab entered" : "labs entered",
      summary: labKeys.length
        ? "Cholesterol, kidney, liver and blood count values"
        : "No other lab values entered yet",
      rows: biomarkerRows(data, labKeys),
      factors: factors("labs"),
      about:
        "Routine lab results such as cholesterol, kidney and liver markers and blood counts. Each one you add makes the estimate more complete.",
      keywords: ["cholesterol", "kidney", "hydrated"],
      tips: [
        "Add fibre-rich foods such as oats, beans and vegetables.",
        "Drink water through the day.",
        "Bring your latest lab report to your next check-up.",
      ],
    },
  ];
  return metrics;
}

/** Recommendations from the backend that belong to this circle, matched by wording. */
export function suggestionsFor(
  metric: Pick<Metric, "keywords">,
  recs: Recommendation[],
): Recommendation[] {
  return recs.filter((r) => {
    const text = `${r.title} ${r.detail}`.toLowerCase();
    return metric.keywords.some((k) => text.includes(k));
  });
}

/** The circle a habit belongs to (first one whose keywords appear in it). */
export function habitMetric(
  rec: Pick<Recommendation, "title" | "detail">,
  metrics: Pick<Metric, "key" | "keywords">[],
): MetricKey | null {
  const text = `${rec.title} ${rec.detail}`.toLowerCase();
  // Check the more specific circles first so "walk after meals" is Body, not Activity
  const order: MetricKey[] = [
    "pressure",
    "body",
    "sugar",
    "labs",
    "sleep",
    "activity",
  ];
  for (const key of order) {
    const m = metrics.find((x) => x.key === key);
    if (m && m.keywords.some((k) => text.includes(k))) return key;
  }
  return null;
}

export function accentColor(c: Theme, accent: Accent) {
  return c[accent];
}

export function greeting(now: Date) {
  const h = now.getHours();
  return h < 5 ? "night" : h < 12 ? "morning" : h < 18 ? "afternoon" : "evening";
}

/** Habit icon from its title. */
export function habitIcon(title: string): IconName {
  const t = title.toLowerCase();
  if (t.includes("walk") || t.includes("move") || t.includes("stretch"))
    return "walk";
  if (t.includes("water") || t.includes("drink") || t.includes("sugar"))
    return "water";
  if (t.includes("fiber") || t.includes("fibre") || t.includes("food"))
    return "nutrition";
  if (t.includes("sleep") || t.includes("wind") || t.includes("bed"))
    return "moon";
  return "leaf";
}
