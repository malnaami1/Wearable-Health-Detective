import test from "node:test";
import assert from "node:assert/strict";
import { demoRequest, demoAnalysis } from "../src/model.ts";
import {
  METRIC_ORDER,
  buildMetrics,
  factorMetric,
  greeting,
  habitIcon,
  habitMetric,
  suggestionsFor,
} from "../src/metrics.ts";

test("empty data gives six dim circles in a fixed order", () => {
  const m = buildMetrics(null, null);
  assert.deepEqual(m.map((x) => x.key), METRIC_ORDER);
  assert.ok(m.every((x) => !x.has && x.value === "—"));
});

test("demo data fills the circles", () => {
  const m = buildMetrics(demoRequest, demoAnalysis.prediction);
  const sleep = m.find((x) => x.key === "sleep");
  assert.ok(sleep.has);
  assert.match(sleep.value, /^\d+(\.\d)?$/);
  assert.ok(m.filter((x) => x.has).length >= 4);
});

test("every model factor lands in one circle", () => {
  for (const f of demoAnalysis.prediction.factors)
    assert.ok(METRIC_ORDER.includes(factorMetric(f)));
});

test("recommendations map to circles", () => {
  const m = buildMetrics(demoRequest, demoAnalysis.prediction);
  const recs = demoAnalysis.recommendations;
  const matched = recs.filter((r) => habitMetric(r, m) !== null);
  assert.ok(matched.length > 0);
  const pressure = m.find((x) => x.key === "pressure");
  for (const r of suggestionsFor(pressure, recs))
    assert.match(`${r.title} ${r.detail}`.toLowerCase(), /blood pressure/);
});

test("walking for blood pressure is a pressure habit, after meals is body", () => {
  const m = buildMetrics(null, null);
  assert.equal(
    habitMetric({ title: "10 minute walk", detail: "Regular walking is linked to healthier blood pressure." }, m),
    "pressure",
  );
  assert.equal(
    habitMetric({ title: "Walk after meals", detail: "A short walk after meals is linked to a healthier waist size and weight." }, m),
    "body",
  );
});

test("greeting and icons", () => {
  assert.equal(greeting(new Date(2026, 0, 1, 8)), "morning");
  assert.equal(greeting(new Date(2026, 0, 1, 14)), "afternoon");
  assert.equal(greeting(new Date(2026, 0, 1, 20)), "evening");
  assert.equal(habitIcon("Drink water"), "water");
  assert.equal(habitIcon("Wind down by 10pm"), "moon");
});
