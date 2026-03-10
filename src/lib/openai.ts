import OpenAI from "openai";
import { LAWYER_SYSTEM_PROMPT } from "./constants";
import type { FineData, EvidenceAttachment } from "./types";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY! });

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

export async function* generateAppeal(
  fineData: FineData,
  evidence: string,
  attachments: EvidenceAttachment[]
): AsyncGenerator<string> {
  const fineDataText = Object.entries(fineData)
    .filter(([, v]) => v !== null)
    .map(([k, v]) => `${k}: ${v}`)
    .join("\n");

  // Separate image attachments (can be sent as vision) from documents (described as text)
  const imageAttachments = attachments.filter((a) =>
    IMAGE_TYPES.includes(a.mimeType)
  );
  const docAttachments = attachments.filter(
    (a) => !IMAGE_TYPES.includes(a.mimeType)
  );

  // Build text description of non-image attachments
  let attachmentDescription = "";
  if (docAttachments.length > 0) {
    attachmentDescription = `\n\nמסמכים נוספים שהמשתמש צירף (${docAttachments.length} קבצים):\n`;
    attachmentDescription += docAttachments
      .map((d, i) => `${i + 1}. ${d.name} (${d.mimeType})`)
      .join("\n");
    attachmentDescription +=
      "\nהמשתמש צירף מסמכים אלו כראיות תומכות. אנא התייחס לקיומם בערעור וציין שהם מצורפים כנספחים.";
  }

  let imageDescription = "";
  if (imageAttachments.length > 0) {
    imageDescription = `\n\nהמשתמש צירף ${imageAttachments.length} תמונות כראיות תומכות. עיין בהן בקפידה והשתמש בכל מידע רלוונטי שעולה מהן (כגון: מצב הכביש, שילוט, תנאי מזג אוויר, תאורה, פרטי רכב, מיקום וכו') כדי לחזק את הערעור. ציין בגוף הערעור שתמונות מצורפות כנספחים.`;
  }

  const userText = `להלן פרטי הדו"ח:
${fineDataText}

${evidence ? `טענות/ראיות נוספות מהמשתמש:\n${evidence}` : "אין טענות נוספות מהמשתמש."}${attachmentDescription}${imageDescription}

אנא נסח מכתב ערעור מפורט ומקצועי.`;

  // Build input as a message with content parts
  const contentParts: OpenAI.Responses.ResponseInputContent[] = [];

  // Add images as vision content
  for (const img of imageAttachments) {
    contentParts.push({
      type: "input_image",
      image_url: `data:${img.mimeType};base64,${img.base64}`,
      detail: "high",
    });
  }

  // Add text
  contentParts.push({
    type: "input_text",
    text: userText,
  });

  const stream = await openai.responses.create({
    model: "gpt-5.4",
    instructions: LAWYER_SYSTEM_PROMPT,
    input: [
      {
        role: "user",
        content: contentParts,
      },
    ],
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
