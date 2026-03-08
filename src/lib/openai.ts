import OpenAI from "openai";
import { LAWYER_SYSTEM_PROMPT } from "./constants";
import type { FineData } from "./types";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY! });

export async function* generateAppeal(
  fineData: FineData,
  evidence: string
): AsyncGenerator<string> {
  const fineDataText = Object.entries(fineData)
    .filter(([, v]) => v !== null)
    .map(([k, v]) => `${k}: ${v}`)
    .join("\n");

  const userMessage = `להלן פרטי הדו"ח:
${fineDataText}

${evidence ? `טענות/ראיות נוספות מהמשתמש:\n${evidence}` : "אין טענות נוספות מהמשתמש."}

אנא נסח מכתב ערעור מפורט ומקצועי.`;

  const stream = await openai.responses.create({
    model: "gpt-5.4",
    instructions: LAWYER_SYSTEM_PROMPT,
    input: userMessage,
    stream: true,
  });

  for await (const event of stream) {
    if (
      event.type === "response.output_text.delta" &&
      event.delta
    ) {
      yield event.delta;
    }
  }
}
