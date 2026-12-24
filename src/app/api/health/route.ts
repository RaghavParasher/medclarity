import { NextResponse } from "next/server";
import { BIOMARKER_SPECS, SAMPLE_REPORTS } from "@/lib/ai/biomarkerDb";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    service: "medclarity-clinical-copilot",
    supportedBiomarkers: BIOMARKER_SPECS.length,
    sampleReports: SAMPLE_REPORTS.length,
    geminiEnvConfigured: Boolean(process.env.GEMINI_API_KEY),
    timestamp: new Date().toISOString()
  });
}
