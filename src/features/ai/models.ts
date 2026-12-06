const DEFAULT_GOOGLE_MODEL = "gemini-2.5-flash";
const RETIRED_DEFAULT_MODEL = "gemma-3-4b-it";

export function getGoogleGenerativeModelId() {
  const configured = process.env.AI_INSIGHTS_MODEL?.trim().replace(/^models\//, "");
  if (!configured || configured === RETIRED_DEFAULT_MODEL) return DEFAULT_GOOGLE_MODEL;
  return configured;
}
