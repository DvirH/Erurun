import { GoogleGenAI } from "@google/genai";
import { GEMINI_EXTRACTION_PROMPT } from "./constants";
import type { FineData } from "./types";

const genai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
const MODEL = "gemini-3.1-pro-preview";

export async function extractFineData(
  base64Data: string,
  mimeType: string
): Promise<FineData> {
  const maxRetries = 5;

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      const response = await genai.models.generateContent({
        model: MODEL,
        contents: [
          {
            role: "user",
            parts: [
              {
                inlineData: {
                  data: base64Data,
                  mimeType,
                },
              },
              { text: GEMINI_EXTRACTION_PROMPT },
            ],
          },
        ],
      });

      let text = response.text?.trim() ?? "";

      // Strip markdown code fences if present
      if (text.startsWith("```")) {
        const lines = text.split("\n");
        text = lines.slice(1, -1).join("\n");
      }

      const parsed = JSON.parse(text) as FineData;
      return parsed;
    } catch (error: unknown) {
      const isRateLimit =
        error instanceof Error &&
        (error.message.includes("429") ||
          error.message.toLowerCase().includes("rate limit"));

      if (isRateLimit && attempt < maxRetries - 1) {
        const wait = Math.pow(2, attempt) * 1000 + Math.random() * 1000;
        await new Promise((resolve) => setTimeout(resolve, wait));
        continue;
      }
      throw error;
    }
  }

  throw new Error("Failed after max retries");
}
