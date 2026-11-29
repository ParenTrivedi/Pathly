import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.GEMINI_API_KEY;
const primaryModel = process.env.GEMINI_MODEL || "gemini-3.8-flash";

const MODEL_CANDIDATES = Array.from(
  new Set([
    primaryModel,
    "gemini-3.8-flash",
    "gemini-4-hydrogen",
    "gemini-3.5-flash-lite",
  ])
);

const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

export async function generateJSON<T>(
  prompt: string,
  fallback: T
): Promise<{ data: T; usedFallback: boolean; modelUsed: string }> {
  if (!ai) {
    console.warn("[PATHLY AI] GEMINI_API_KEY missing in .env.local — using fallback.");
    return { data: fallback, usedFallback: true, modelUsed: "fallback" };
  }

  for (const model of MODEL_CANDIDATES) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        },
      });

      const raw = response.text?.trim() ?? "";
      const cleaned = raw
        .replace(/^```json\s*/i, "")
        .replace(/^```\s*/i, "")
        .replace(/\s*```$/, "");

      const parsed = JSON.parse(cleaned) as T;
      console.log(`[PATHLY AI] Generated JSON plan using live model: ${model}`);
      return { data: parsed, usedFallback: false, modelUsed: model };
    } catch (err) {
      console.warn(`[PATHLY AI] Model ${model} failed, trying next...`, err);
    }
  }

  console.error("[PATHLY AI] All Gemini models failed — using fallback data.");
  return { data: fallback, usedFallback: true, modelUsed: "fallback" };
}

export async function generateText(
  prompt: string,
  fallback: string
): Promise<string> {
  if (!ai) {
    console.warn("[PATHLY AI] GEMINI_API_KEY missing in .env.local — using fallback.");
    return fallback;
  }

  for (const model of MODEL_CANDIDATES) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
      });
      const text = response.text?.trim();
      if (text) {
        console.log(`[PATHLY AI] Generated mentor reply using live model: ${model}`);
        return text;
      }
    } catch (err) {
      console.warn(`[PATHLY AI] Model ${model} failed, trying next...`, err);
    }
  }

  return fallback;
}