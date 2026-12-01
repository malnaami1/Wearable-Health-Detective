import { test } from "node:test";
import assert from "node:assert/strict";
import {
  buildRequest,
  fields,
  requestToDraft,
  demoRequest,
  gapLabel,
  demoAnalysis,
  missingLabel,
} from "../src/model.ts";
import { analyze, validateAnalysis } from "../src/api.ts";

const draft = () => requestToDraft(demoRequest);
test("builds exact backend payload for all modalities", () => {
  assert.deepEqual(
    buildRequest("45", ["biomarker", "activity", "sleep"], draft()),
    demoRequest,
  );
});
test("all 40 biomarker keys are unique; old keys are absent", () => {
  assert.equal(fields.biomarker.length, 40);
  assert.equal(new Set(fields.biomarker.map((f) => f.key)).size, 40);
  for (const k of [
    "fasting_glucose",
    "insulin",
    "diabetes",
    "glucose_2hr",
    "vigorous_work",
  ]) {
    assert.ok(!fields.biomarker.some((f) => f.key === k));
  }
});
test("omits blank biomarkers but preserves valid zero", () => {
  const req = buildRequest("45", ["biomarker"], {
    bmi: "28.5",
    glucose: "  ",
    diastolic_bp: "0",
  });
  assert.deepEqual(req, { age: 45, biomarker: { bmi: 28.5, diastolic_bp: 0 } });
});
test("rejects a selected biomarker section with no values", () => {
  assert.throws(
    () => buildRequest("45", ["biomarker"], {}),
    /Enter at least one biomarker value/,
  );
});
test("omits disabled sections even with previously entered values", () => {
  assert.deepEqual(buildRequest("45", ["sleep"], draft()), {
    age: 45,
    sleep: demoRequest.sleep,
  });
});
test("accepts biomarkers alone or combined with sleep", () => {
  assert.deepEqual(buildRequest("45", ["biomarker"], draft()), {
    age: 45,
    biomarker: demoRequest.biomarker,
  });
  assert.deepEqual(buildRequest("45", ["biomarker", "sleep"], draft()), {
    age: 45,
    biomarker: demoRequest.biomarker,
    sleep: demoRequest.sleep,
  });
});
test("rejects absent, fractional and out-of-range age", () => {
  for (const age of ["", "17", "81", "25.5"])
    assert.throws(() => buildRequest(age, ["sleep"], draft()));
});
test("rejects nonfinite numbers, out-of-range values and invalid categorical codes", () => {
  for (const patch of [
    { bmi: "Infinity" },
    { sex: "1.5" },
    { glucose: "19" },
    { sodium: "181" },
  ])
    assert.throws(() =>
      buildRequest("45", ["biomarker"], { ...draft(), ...patch }),
    );
});
test("requires all activity and sleep fields", () => {
  assert.throws(() => buildRequest("45", ["sleep"], { mean_sleep_min: "470" }));
  assert.throws(() =>
    buildRequest("45", ["activity"], { avg_active_minutes: "30" }),
  );
});
test("requires a modality and coherent sleep range", () => {
  assert.throws(() => buildRequest("45", [], {}));
  assert.throws(() =>
    buildRequest("45", ["sleep"], { ...draft(), min_sleep_min: "500" }),
  );
});
test("describes older, younger and equal ages correctly; resolves backend missing-input labels", () => {
  assert.match(gapLabel(-3), /younger/);
  assert.match(gapLabel(3), /older/);
  assert.match(gapLabel(0), /Matches/);
  assert.equal(missingLabel("hba1c"), "HbA1c");
  assert.equal(missingLabel("sleep"), "Sleep data");
});
test("accepts the nested response including optional null source", () => {
  assert.deepEqual(validateAnalysis(demoAnalysis), demoAnalysis);
  const p = {
    ...demoAnalysis.prediction,
    factors: [{ ...demoAnalysis.prediction.factors[0], source: null }],
  };
  assert.deepEqual(
    validateAnalysis({ ...demoAnalysis, prediction: p }).prediction,
    p,
  );
});
test("rejects malformed API responses", () => {
  for (const response of [
    {},
    demoAnalysis.prediction,
    { ...demoAnalysis, prediction: { ...demoAnalysis.prediction, gap: "5.1" } },
    {
      ...demoAnalysis,
      prediction: { ...demoAnalysis.prediction, missing_inputs: [5] },
    },
    { ...demoAnalysis, explanation: null },
    { ...demoAnalysis, recommendations: [{ title: "x" }] },
    {
      ...demoAnalysis,
      prediction: { ...demoAnalysis.prediction, factors: [null] },
    },
  ])
    assert.throws(
      () => validateAnalysis(response),
      /unexpected analysis format/,
    );
});
test("posts exactly to /analyze and returns the nested response", async () => {
  const original = global.fetch;
  try {
    global.fetch = async (url, options) => {
      assert.equal(url, "http://localhost:8000/analyze");
      assert.equal(options.method, "POST");
      assert.deepEqual(JSON.parse(options.body), demoRequest);
      return new Response(JSON.stringify(demoAnalysis));
    };
    assert.deepEqual(
      await analyze("http://localhost:8000/", demoRequest),
      demoAnalysis,
    );
  } finally {
    global.fetch = original;
  }
});
test("handles missing models, validation and network errors without demo fallback", async () => {
  const original = global.fetch;
  try {
    global.fetch = async () => new Response("{}", { status: 503 });
    await assert.rejects(
      () => analyze("http://localhost:8000", demoRequest),
      /models are not ready/,
    );
    global.fetch = async () =>
      new Response(
        JSON.stringify({
          detail: [{ loc: ["body", "age"], msg: "Invalid age" }],
        }),
        { status: 422 },
      );
    await assert.rejects(
      () => analyze("http://localhost:8000", demoRequest),
      /age: Invalid age/,
    );
    global.fetch = async () => {
      throw new TypeError("fetch failed");
    };
    await assert.rejects(
      () => analyze("http://localhost:8000", demoRequest),
      /Cannot reach the backend/,
    );
  } finally {
    global.fetch = original;
  }
});
