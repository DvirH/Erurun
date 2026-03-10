import { NextResponse } from "next/server";
import { extractFineData } from "@/lib/gemini";
import { ACCEPTED_FILE_TYPES } from "@/lib/constants";

// In-memory rate limiter: email -> array of timestamps
const rateLimitMap = new Map<string, number[]>();

const RATE_LIMIT_MAX = 3;
const RATE_LIMIT_WINDOW_MS = 5 * 60 * 1000; // 5 minutes
const MAX_PDF_PAGES = 2;

function checkRateLimit(email: string): boolean {
  const now = Date.now();
  const timestamps = rateLimitMap.get(email) ?? [];

  // Remove entries outside the window
  const recent = timestamps.filter((t) => now - t < RATE_LIMIT_WINDOW_MS);

  if (recent.length >= RATE_LIMIT_MAX) {
    rateLimitMap.set(email, recent);
    return false;
  }

  recent.push(now);
  rateLimitMap.set(email, recent);
  return true;
}

/**
 * Count pages in a PDF by counting /Type /Page occurrences (excluding /Pages).
 * This is a lightweight heuristic that works for most PDFs without needing a full parser.
 */
function countPdfPages(buffer: ArrayBuffer): number {
  const bytes = new Uint8Array(buffer);
  const text = new TextDecoder("latin1").decode(bytes);

  // Match /Type /Page (but not /Type /Pages)
  const matches = text.match(/\/Type\s*\/Page(?!s)/g);
  return matches ? matches.length : 0;
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const email = formData.get("email") as string | null;

    if (!email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    if (!ACCEPTED_FILE_TYPES.includes(file.type)) {
      return NextResponse.json(
        { error: `Unsupported file type: ${file.type}. Accepted: PDF, JPEG, PNG, WebP` },
        { status: 400 }
      );
    }

    const buffer = await file.arrayBuffer();

    // Check PDF page count
    if (file.type === "application/pdf") {
      const pageCount = countPdfPages(buffer);
      if (pageCount > MAX_PDF_PAGES) {
        return NextResponse.json(
          { error: `הקובץ מכיל ${pageCount} עמודים. ניתן להעלות מסמך עד ${MAX_PDF_PAGES} עמודים בלבד.` },
          { status: 400 }
        );
      }
    }

    // Check rate limit
    if (!checkRateLimit(email)) {
      return NextResponse.json(
        { error: "הגעת למגבלת הניסיונות. אנא נסה/י שוב בעוד מספר דקות." },
        { status: 429 }
      );
    }

    const base64 = Buffer.from(buffer).toString("base64");

    const fineData = await extractFineData(base64, file.type);

    return NextResponse.json({ fineData });
  } catch (error) {
    console.error("Extraction error:", error);
    return NextResponse.json(
      { error: "Failed to extract fine data" },
      { status: 500 }
    );
  }
}
