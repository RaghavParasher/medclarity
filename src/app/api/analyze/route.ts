import { NextResponse } from "next/server";
import { z } from "zod";
import { analyzeClinicalDocument } from "@/lib/ai/clinicalAnalyzer";
import { ReadingLevelSchema } from "@/lib/types";

const AnalyzeRequestSchema = z.object({
  rawText: z.string().min(10).max(8000),
  readingLevel: ReadingLevelSchema.default("plain"),
  apiKey: z.string().optional()
});

export async function POST(req: Request) {
  try {
    const raw = await req.json();
    const parsed = AnalyzeRequestSchema.parse(raw);
    const result = await analyzeClinicalDocument(parsed.rawText, {
      readingLevel: parsed.readingLevel,
      apiKey: parsed.apiKey
    });
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to analyze report" },
      { status: 400 }
    );
  }
}
