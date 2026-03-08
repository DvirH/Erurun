import { NextResponse } from "next/server";
import { extractFineData } from "@/lib/gemini";
import { ACCEPTED_FILE_TYPES } from "@/lib/constants";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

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
