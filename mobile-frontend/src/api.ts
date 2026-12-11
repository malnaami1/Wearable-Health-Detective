import type { Analysis, RequestData } from "./model";
const object = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);
const finite = (v: unknown): v is number =>
  typeof v === "number" && Number.isFinite(v);
export function validateAnalysis(data: unknown): Analysis {
  const p = object(data) ? data.prediction : undefined;
  if (
    !object(data) ||
    !object(p) ||
    [
      "chronological_age",
      "predicted_biological_age",
      "gap",
      "other_years",
      "raw_prediction",
    ].some((k) => !finite(p[k])) ||
    !Array.isArray(p.factors) ||
    p.factors.some(
      (f) =>
        !object(f) ||
        typeof f.name !== "string" ||
        !finite(f.value) ||
        !finite(f.impact_years) ||
        (f.source != null &&
          !["biomarker", "sleep", "activity"].includes(String(f.source))),
    ) ||
    !Array.isArray(p.missing_inputs) ||
    p.missing_inputs.some((k) => typeof k !== "string") ||
    typeof data.explanation !== "string" ||
    !Array.isArray(data.recommendations) ||
    data.recommendations.some(
      (r) =>
        !object(r) ||
        typeof r.title !== "string" ||
        typeof r.detail !== "string" ||
        typeof r.frequency !== "string",
    )
  )
    throw new Error("The server returned an unexpected analysis format.");
  return data as Analysis;
}
export async function analyze(
  baseUrl: string,
  body: RequestData,
): Promise<Analysis> {
  const base = baseUrl.trim().replace(/\/+$/, "");
  if (!/^https?:\/\/[^\s]+$/.test(base))
    throw new Error(
      "Enter the API address in Profile, starting with http:// or https://.",
    );
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 30000);
  try {
    const response = await fetch(`${base}/analyze`, {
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
            : `Analysis failed (${response.status}). Please retry.`;
      throw new Error(detail);
    }
    return validateAnalysis(data);
  } catch (error) {
    if (controller.signal.aborted)
      throw new Error(
        "The analysis timed out. Check the API connection and try again.",
      );
    if (error instanceof TypeError)
      throw new Error(
        `Cannot reach the backend at ${base}. Make sure it is running, or change the address in Profile.`,
      );
    throw error;
  } finally {
    clearTimeout(timer);
  }
}
