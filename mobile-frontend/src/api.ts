import type { Prediction, RequestData } from "./model";
export function validatePrediction(data: any): Prediction {
  const numeric = [
    "chronological_age",
    "predicted_biological_age",
    "gap",
    "other_years",
  ];
  if (
    !data ||
    numeric.some(
      (k) => typeof data[k] !== "number" || !Number.isFinite(data[k]),
    ) ||
    !Array.isArray(data.factors) ||
    data.factors.some(
      (f: any) =>
        typeof f.name !== "string" ||
        !Number.isFinite(f.value) ||
        !Number.isFinite(f.impact_years),
    ) ||
    !data.model_predictions ||
    !data.weights_used ||
    [data.model_predictions, data.weights_used].some(
      (m) =>
        typeof m !== "object" ||
        Array.isArray(m) ||
        Object.values(m).some(
          (v) => typeof v !== "number" || !Number.isFinite(v),
        ),
    )
  )
    throw new Error("The server returned an unexpected prediction format.");
  return data;
}
export async function predict(
  baseUrl: string,
  body: RequestData,
): Promise<Prediction> {
  const base = baseUrl.trim().replace(/\/+$/, "");
  if (!/^https?:\/\/[^\s]+$/.test(base))
    throw new Error(
      "Enter the API address in Profile, starting with http:// or https://.",
    );
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 30000);
  try {
    const response = await fetch(`${base}/predict`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    const data = await response.json().catch(() => null);
    if (!response.ok) {
      if (response.status === 503)
        throw new Error(
          "The backend models are not ready. Train or restore the model files, then retry.",
        );
      const detail =
        typeof data?.detail === "string"
          ? data.detail
          : Array.isArray(data?.detail)
            ? data.detail
                .map((e: any) => `${e.loc?.slice(1).join(".")}: ${e.msg}`)
                .join("\n")
            : `Prediction failed (${response.status}). Please retry.`;
      throw new Error(detail);
    }
    return validatePrediction(data);
  } catch (error) {
    if (controller.signal.aborted)
      throw new Error(
        "The prediction timed out. Check the API connection and try again.",
      );
    if (error instanceof TypeError)
      throw new Error(
        "Cannot reach the API. Check its address and make sure your phone and computer are on the same network.",
      );
    throw error;
  } finally {
    clearTimeout(timer);
  }
}
