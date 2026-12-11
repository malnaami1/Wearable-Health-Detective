import type { Analysis, Factor, Recommendation, RequestData } from "./model";

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const r2 = (n: number) => Math.round(n * 100) / 100;

/**
 * Demo-mode estimate calculated on the device from what the user typed.
 * This is a simplified rule set for showing the app without the backend. It is
 * NOT the trained model and must not be presented as a real prediction.
 */
export function estimateLocally(req: RequestData): Analysis {
  const f: Factor[] = [];
  const add = (name: string, value: number, impact: number, source: Factor["source"]) =>
    f.push({ name, value, impact_years: r2(impact), source });
  const b = req.biomarker ?? {};
  if (b.systolic_bp !== undefined)
    add("systolic blood pressure", b.systolic_bp, clamp((b.systolic_bp - 115) * 0.08, -1.5, 4), "biomarker");
  if (b.diastolic_bp !== undefined)
    add("diastolic blood pressure", b.diastolic_bp, clamp((b.diastolic_bp - 75) * 0.05, -1, 2), "biomarker");
  if (b.bmi !== undefined)
    add("body mass index", b.bmi, clamp(Math.abs(b.bmi - 22.5) * 0.18 - 0.3, -0.3, 3), "biomarker");
  if (b.waist_cm !== undefined)
    add("waist circumference", b.waist_cm, clamp((b.waist_cm - (b.sex === 1 ? 94 : 80)) * 0.05, -1, 2.5), "biomarker");
  if (b.glucose !== undefined)
    add("blood glucose", b.glucose, clamp((b.glucose - 90) * 0.06, -0.5, 3), "biomarker");
  if (b.hba1c !== undefined)
    add("HbA1c", b.hba1c, clamp((b.hba1c - 5.3) * 1.4, -0.5, 3), "biomarker");
  if (b.total_cholesterol !== undefined)
    add("total cholesterol", b.total_cholesterol, clamp((b.total_cholesterol - 190) * 0.015, -0.5, 1.5), "biomarker");
  if (b.hdl !== undefined)
    add("HDL cholesterol", b.hdl, clamp((50 - b.hdl) * 0.04, -1, 1), "biomarker");
  if (b.pulse !== undefined)
    add("resting pulse", b.pulse, clamp((b.pulse - 65) * 0.03, -0.5, 1), "biomarker");
  const sl = req.sleep;
  if (sl) {
    const h = sl.mean_sleep_min / 60;
    add("average sleep", Math.round(sl.mean_sleep_min), clamp(Math.abs(h - 7.5) * 0.7 - 0.2, -0.2, 2.5), "sleep");
    add("shortest night", Math.round(sl.min_sleep_min), sl.min_sleep_min < 300 ? 0.6 : sl.min_sleep_min < 360 ? 0.25 : -0.1, "sleep");
    add("sleep variation", Math.round(sl.std_sleep_min), clamp((sl.std_sleep_min - 60) * 0.01, -0.2, 0.8), "sleep");
  }
  const ac = req.activity;
  if (ac) {
    add("average daily movement", ac.avg_daily_activity, clamp((10 - ac.avg_daily_activity) * 0.12, -1.5, 1.5), "activity");
    add("active minutes", Math.round(ac.avg_active_minutes), clamp((30 - ac.avg_active_minutes) * 0.02, -1, 1), "activity");
  }
  const total = f.reduce((sum, x) => sum + x.impact_years, 0);
  const predicted = Math.round(clamp(req.age + total, 18, 100) * 10) / 10;
  const factors = [...f].sort((a, b2) => Math.abs(b2.impact_years) - Math.abs(a.impact_years));
  const worst = (re: RegExp) => f.some((x) => re.test(x.name) && x.impact_years > 0.3);
  const recs: Recommendation[] = [];
  const push = (title: string, detail: string, frequency = "daily") => {
    if (!recs.some((r) => r.title === title)) recs.push({ title, detail, frequency });
  };
  if (worst(/blood pressure|pulse/)) push("10 minute walk", "Regular walking is linked to healthier blood pressure.");
  if (worst(/waist|body mass/)) push("Walk after meals", "A short walk after meals is linked to a healthier waist size and weight.");
  if (worst(/glucose|HbA1c/)) push("Swap a sugary drink for water", "Cutting back on sugary drinks is linked to steadier blood sugar.");
  if (worst(/cholesterol|HDL/)) push("Add a fiber-rich food", "Oats, beans and vegetables are linked to healthier cholesterol.");
  if (worst(/sleep|night/)) push("Wind down by 10pm", "A consistent bedtime is linked to better sleep and recovery.");
  if (worst(/movement|active/)) push("Daily walk", "More daily movement is linked to slower aging.");
  if (recs.length < 2) push("Drink water", "Staying hydrated supports healthy kidney function.");
  if (recs.length < 2) push("10 minute walk", "Regular walking is linked to healthier blood pressure.");
  const missing = (["biomarker", "sleep", "activity"] as const).filter((k) => !req[k]);
  const gap = Math.round((predicted - req.age) * 10) / 10;
  return {
    prediction: {
      chronological_age: req.age,
      predicted_biological_age: predicted,
      gap,
      factors: factors.slice(0, 8),
      other_years: 0,
      raw_prediction: predicted,
      missing_inputs: missing,
    },
    explanation:
      "Demo mode: this estimate was calculated on your device from the values you entered, using a simplified set of rules instead of the trained model. Connect the backend for a real estimate. Contributions are associations, not diagnoses.",
    recommendations: recs.slice(0, 4),
  };
}
