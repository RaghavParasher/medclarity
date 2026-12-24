import { MedClarityApp } from "@/components/MedClarityApp";
import { SAMPLE_REPORTS } from "@/lib/ai/biomarkerDb";
import { analyzeClinicalDocument } from "@/lib/ai/clinicalAnalyzer";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { analysis, engine } = await analyzeClinicalDocument(SAMPLE_REPORTS[0].rawText, {
    readingLevel: "plain"
  });

  return <MedClarityApp initialAnalysis={analysis} initialEngine={engine} />;
}
