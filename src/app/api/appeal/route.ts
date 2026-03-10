import { generateAppeal } from "@/lib/openai";
import type { FineData, EvidenceAttachment } from "@/lib/types";

export async function POST(request: Request) {
  try {
    const { fineData, evidence, attachments } = (await request.json()) as {
      fineData: FineData;
      evidence: string;
      attachments?: EvidenceAttachment[];
    };

    if (!fineData) {
      return new Response(JSON.stringify({ error: "No fine data provided" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of generateAppeal(fineData, evidence, attachments ?? [])) {
            controller.enqueue(encoder.encode(chunk));
          }
          controller.close();
        } catch (error) {
          console.error("Appeal generation error:", error);
          controller.error(error);
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Transfer-Encoding": "chunked",
      },
    });
  } catch (error) {
    console.error("Appeal route error:", error);
    return new Response(JSON.stringify({ error: "Failed to generate appeal" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
