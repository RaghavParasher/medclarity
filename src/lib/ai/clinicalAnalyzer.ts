import {
  ClinicalAnalysisSchema,
  type CareTask,
  type ClinicalAnalysisOutput,
  type ReadingLevel
} from "../types.ts";
import {
  extractBiomarkersFromText,
  extractMedicationsFromText
} from "./biomarkerDb.ts";

function buildDeterministicAnalysis(
  rawText: string,
  readingLevel: ReadingLevel
): ClinicalAnalysisOutput {
  const biomarkers = extractBiomarkersFromText(rawText);
  const { medications, interactionAlerts } = extractMedicationsFromText(rawText);
  const lower = rawText.toLowerCase();

  const abnormal = biomarkers.filter((b) => b.status !== "optimal");
  const highCount = biomarkers.filter((b) => b.status === "high" || b.status === "low").length;

  let reportTitle = "Personal Clinical Summary";
  if (/discharge|post-op|appendectomy|surgery/.test(lower)) {
    reportTitle = "Hospital Discharge & Recovery Plan";
  } else if (/lipid|ldl|hba1c|metabolic/.test(lower)) {
    reportTitle = "Metabolic, Cholesterol & Vitamin Lab Review";
  } else if (/tsh|ferritin|hemoglobin|fatigue/.test(lower)) {
    reportTitle = "Thyroid, Iron & Energy Lab Review";
  }

  let overallTone: ClinicalAnalysisOutput["overallTone"] = "reassuring";
  if (/urgent|fever|incision|appendectomy/.test(lower) || highCount >= 2) {
    overallTone = "attention";
  }
  if (/chest pain|shortness of breath|sepsis|critical/.test(lower)) {
    overallTone = "urgent";
  }

  let headlineSummary = "";
  if (biomarkers.length > 0 && abnormal.length > 0) {
    const flaggedNames = abnormal.map((b) => `${b.name} (${b.value} ${b.unit})`).join(", ");
    headlineSummary =
      readingLevel === "plain"
        ? `Out of ${biomarkers.length} lab markers checked, ${
            biomarkers.length - abnormal.length
          } look healthy and ${
            abnormal.length
          } need gentle follow-up: ${flaggedNames}. None of these require panic—they give you a clear roadmap for your next doctor visit.`
        : `Parsed ${biomarkers.length} quantitative biomarkers: ${
            biomarkers.length - abnormal.length
          } within reference bounds and ${abnormal.length} flagged (${flaggedNames}) for targeted clinical follow-up.`;
  } else if (medications.length > 0) {
    headlineSummary =
      readingLevel === "plain"
        ? `Your discharge instructions focus on steady recovery: we organized your ${medications.length} medication(s) into a simple daily schedule and highlighted the warning signs to watch closely.`
        : `Structured ${medications.length} discharge medications with dosing guardrails, interaction checks, and post-acute red-flag surveillance criteria.`;
  } else {
    headlineSummary =
      "We structured your medical notes into plain-English takeaways, safety checks, and questions to bring to your next appointment.";
  }

  // Red flags tailored to content
  const redFlags: string[] = [];
  if (/fever|incision|surgery|appendectomy/.test(lower)) {
    redFlags.push("Fever above 100.4°F (38°C) or chills during recovery");
    redFlags.push("Spreading redness, warmth, swelling, or pus at the incision site");
    redFlags.push("Worsening abdominal pain, persistent vomiting, or inability to keep fluids down");
  }
  if (biomarkers.some((b) => b.id === "hemoglobin" && b.status === "low")) {
    redFlags.push("New dizziness, fainting, chest tightness, or shortness of breath at rest");
  }
  if (biomarkers.some((b) => b.id === "hba1c" && b.status !== "optimal")) {
    redFlags.push("Sudden excessive thirst, frequent urination, or blurry vision");
  }
  if (redFlags.length === 0) {
    redFlags.push("Any sudden chest pain, difficulty breathing, severe dizziness, or allergic rash");
  }

  // Personalized questions for doctor
  const doctorQuestions: string[] = [];
  for (const b of abnormal.slice(0, 3)) {
    doctorQuestions.push(
      `My ${b.name} came back at ${b.value} ${b.unit} (reference ${b.refMin}–${b.refMax}). What target should we aim for over the next 3 months?`
    );
  }
  if (medications.length > 0) {
    doctorQuestions.push(
      `Are there specific foods, supplements, or timing gaps I should follow while taking ${medications
        .map((m) => m.name)
        .slice(0, 2)
        .join(" and ")}?`
    );
  }
  if (doctorQuestions.length < 2) {
    doctorQuestions.push("When should we repeat these labs or schedule my next follow-up check?");
    doctorQuestions.push("Which warning signs mean I should call the clinic right away?");
  }

  // 7-day care schedule
  const careSchedule: CareTask[] = [];
  if (medications.some((m) => m.timing === "Morning")) {
    const morningMeds = medications.filter((m) => m.timing === "Morning").map((m) => m.name);
    careSchedule.push({
      id: "task-am",
      dayRange: "Days 1–7",
      slot: "Morning",
      title: `Take ${morningMeds.join(" + ")}`,
      detail: "Pair with water/breakfast as directed and track any stomach sensitivity."
    });
  } else {
    careSchedule.push({
      id: "task-am-habit",
      dayRange: "Days 1–7",
      slot: "Morning",
      title: "Hydrate & balanced protein/fiber breakfast",
      detail: "Helps stabilize morning blood sugar and energy."
    });
  }

  if (/surgery|incision|appendectomy/.test(lower)) {
    careSchedule.push({
      id: "task-noon-wound",
      dayRange: "Days 1–5",
      slot: "Afternoon",
      title: "Check incision & gentle 10-min indoor walk",
      detail: "Keep dressing clean/dry for 48h and avoid lifting > 10 lbs for 2 weeks."
    });
  } else {
    careSchedule.push({
      id: "task-noon-move",
      dayRange: "Days 1–7",
      slot: "Afternoon",
      title: "20-minute brisk walk after lunch",
      detail: "Supports healthy HDL, insulin sensitivity, and steady circulation."
    });
  }

  if (medications.some((m) => m.timing === "Evening" || m.timing === "With Food")) {
    const pmMeds = medications
      .filter((m) => m.timing === "Evening" || m.timing === "With Food")
      .map((m) => m.name);
    careSchedule.push({
      id: "task-pm-meds",
      dayRange: "Days 1–7",
      slot: "Evening",
      title: `Evening dose: ${pmMeds.join(" & ")}`,
      detail: "Log symptoms or temperature before bed so trends are easy to share with your clinician."
    });
  } else {
    careSchedule.push({
      id: "task-pm-prep",
      dayRange: "Day 7",
      slot: "Evening",
      title: "Review Doctor Visit Checklist",
      detail: "Check off your saved questions and pack a list of all current supplements."
    });
  }

  return {
    reportTitle,
    overallTone,
    headlineSummary,
    clarityScore: 94,
    biomarkers,
    medications,
    interactionAlerts,
    redFlags,
    doctorQuestions,
    careSchedule
  };
}

function extractJson(text: string): unknown {
  const trimmed = text.trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
    if (fenced?.[1]) return JSON.parse(fenced[1].trim());
    const start = trimmed.indexOf("{");
    const end = trimmed.lastIndexOf("}");
    if (start !== -1 && end > start) {
      return JSON.parse(trimmed.slice(start, end + 1));
    }
    throw new Error("Invalid JSON output");
  }
}

export async function analyzeClinicalDocument(
  rawText: string,
  opts: { readingLevel?: ReadingLevel; apiKey?: string } = {}
): Promise<{
  analysis: ClinicalAnalysisOutput;
  engine: "gemini-live" | "clinical-nlp-engine";
}> {
  const readingLevel = opts.readingLevel ?? "plain";
  const effectiveKey = opts.apiKey?.trim() || process.env.GEMINI_API_KEY;

  if (!effectiveKey) {
    return {
      analysis: buildDeterministicAnalysis(rawText, readingLevel),
      engine: "clinical-nlp-engine"
    };
  }

  try {
    const model = process.env.MEDCLARITY_GEMINI_MODEL || "gemini-2.5-flash";
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
      effectiveKey
    )}`;

    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: {
          parts: [
            {
              text: `You are MedClarity, a compassionate, medically accurate patient communication assistant. Reading level: ${
                readingLevel === "plain" ? "6th-grade warm plain English" : "detailed patient-clinical education"
              }. Return ONLY strict JSON matching {reportTitle, overallTone: "reassuring"|"attention"|"urgent", headlineSummary, clarityScore: 0..100, biomarkers: [{id, name, value, unit, refMin, refMax, scaleMin, scaleMax, status: "low"|"optimal"|"borderline"|"high", plainExplanation, detailedNote, nextStep}], medications: [{name, dose, timing: "Morning"|"Afternoon"|"Evening"|"With Food"|"As Needed", purpose, caution}], interactionAlerts: string[], redFlags: string[], doctorQuestions: string[], careSchedule: [{id, dayRange, slot: "Morning"|"Afternoon"|"Evening", title, detail}]}.`
            }
          ]
        },
        contents: [{ role: "user", parts: [{ text: rawText }] }],
        generationConfig: {
          temperature: 0.15,
          responseMimeType: "application/json"
        }
      })
    });

    if (!res.ok) throw new Error(`Gemini HTTP ${res.status}`);

    const payload = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const text = payload.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
    const parsed = ClinicalAnalysisSchema.parse(extractJson(text));
    return { analysis: parsed, engine: "gemini-live" };
  } catch {
    return {
      analysis: buildDeterministicAnalysis(rawText, readingLevel),
      engine: "clinical-nlp-engine"
    };
  }
}
