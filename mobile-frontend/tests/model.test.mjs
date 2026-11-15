import { test } from "node:test";
import assert from "node:assert/strict";
import {
  buildRequest,
  requestToDraft,
  demoRequest,
  gapLabel,
} from "../src/model.js";
import { predict, validatePrediction } from "../src/api.js";
import { demoPrediction } from "../src/model.js";
test("builds exact backend payload for all modalities", () =>
  assert.deepEqual(
    buildRequest(
      "35",
      ["biomarker", "activity", "sleep"],
      requestToDraft(demoRequest),
    ),
    demoRequest,
  ));
test("omits disabled sections even with previously entered values", () =>
  assert.deepEqual(buildRequest("35", ["sleep"], requestToDraft(demoRequest)), {
    age: 35,
    sleep: demoRequest.sleep,
  }));
test("rejects absent, fractional and out-of-range age", () => {
  for (const age of ["", "17", "81", "25.5"])
    assert.throws(() =>
      buildRequest(age, ["sleep"], requestToDraft(demoRequest)),
    );
});
test("rejects empty inputs, nonfinite numbers and invalid categorical codes", () => {
  const d = requestToDraft(demoRequest);
  for (const patch of [
    { insulin: "" },
    { bmi: "Infinity" },
    { sex: "1.5" },
    { fasting_glucose: "29" },
  ])
    assert.throws(() => buildRequest("35", ["biomarker"], { ...d, ...patch }));
});
test("requires a modality and coherent sleep range", () => {
  assert.throws(() => buildRequest("35", [], {}));
  assert.throws(() =>
    buildRequest("35", ["sleep"], {
      ...requestToDraft(demoRequest),
      min_sleep_min: "500",
    }),
  );
});
test("accepts valid zero insulin and zero variability", () => {
  const d = {
    ...requestToDraft(demoRequest),
    insulin: "0",
    std_sleep_min: "0",
  };
  assert.equal(
    buildRequest("35", ["biomarker", "sleep"], d).biomarker.insulin,
    0,
  );
});
test("describes older, younger and equal ages correctly", () => {
  assert.match(gapLabel(-3), /younger/);
  assert.match(gapLabel(3), /older/);
  assert.match(gapLabel(0), /Matches/);
});
test("rejects malformed API responses", () => {
  assert.throws(() => validatePrediction({}));
  assert.throws(() => validatePrediction({ ...demoPrediction, gap: "-3" }));
});
test("posts only to prediction endpoint and returns the response", async () => {
  const original = global.fetch;
  try {
    global.fetch = async (url, options) => {
      assert.equal(url, "http://localhost:8000/predict");
      assert.equal(options.method, "POST");
      assert.deepEqual(JSON.parse(options.body), demoRequest);
      return new Response(JSON.stringify(demoPrediction));
    };
    assert.deepEqual(
      await predict("http://localhost:8000/", demoRequest),
      demoPrediction,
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
      () => predict("http://localhost:8000", demoRequest),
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
      () => predict("http://localhost:8000", demoRequest),
      /age: Invalid age/,
    );
    global.fetch = async () => {
      throw new TypeError("fetch failed");
    };
    await assert.rejects(
      () => predict("http://localhost:8000", demoRequest),
      /Cannot reach/,
    );
  } finally {
    global.fetch = original;
  }
});
