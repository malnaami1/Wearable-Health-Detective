import test from "node:test";
import assert from "node:assert/strict";
import { estimateLocally } from "../src/localEstimate.ts";
import { validateAnalysis } from "../src/api.ts";

const req = {
  age: 40,
  biomarker: { systolic_bp: 135, waist_cm: 100, glucose: 105 },
  sleep: { mean_sleep_min: 360, min_sleep_min: 280, max_sleep_min: 450, std_sleep_min: 70 },
};

test("demo estimate responds to what was entered", () => {
  const a = estimateLocally(req);
  assert.equal(a.prediction.chronological_age, 40);
  assert.ok(a.prediction.gap > 0);
  assert.deepEqual(a.prediction.missing_inputs, ["activity"]);
  assert.ok(a.recommendations.length >= 2);
  validateAnalysis(a);
});

test("healthier inputs give a younger estimate than unhealthy ones", () => {
  const good = estimateLocally({
    age: 40,
    biomarker: { systolic_bp: 110, waist_cm: 75, glucose: 85 },
    sleep: { mean_sleep_min: 450, min_sleep_min: 400, max_sleep_min: 500, std_sleep_min: 30 },
  });
  assert.ok(good.prediction.predicted_biological_age < estimateLocally(req).prediction.predicted_biological_age);
  assert.ok(good.prediction.gap <= 0);
});
