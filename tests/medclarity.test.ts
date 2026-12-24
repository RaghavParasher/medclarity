import assert from "node:assert/strict";
import test from "node:test";
import {
  SAMPLE_REPORTS,
  extractBiomarkersFromText,
  extractMedicationsFromText
} from "../src/lib/ai/biomarkerDb.ts";
import { analyzeClinicalDocument } from "../src/lib/ai/clinicalAnalyzer.ts";

test("extractBiomarkersFromText parses Lipid & Metabolic markers with accurate statuses", () => {
  const markers = extractBiomarkersFromText(SAMPLE_REPORTS[0].rawText);
  assert.ok(markers.length >= 6);

  const ldl = markers.find((m) => m.id === "ldl");
  assert.equal(ldl?.value, 168);
  assert.equal(ldl?.status, "high");

  const vitd = markers.find((m) => m.id === "vitd");
  assert.equal(vitd?.value, 19);
  assert.equal(vitd?.status, "low");

  const egfr = markers.find((m) => m.id === "egfr");
  assert.equal(egfr?.status, "optimal");
});

test("extractMedicationsFromText detects discharge meds and NSAID/Acetaminophen guardrails", () => {
  const { medications, interactionAlerts } = extractMedicationsFromText(
    SAMPLE_REPORTS[1].rawText
  );
  assert.equal(medications.length, 3);
  assert.ok(
    interactionAlerts.some((a) => a.includes("Acetaminophen")),
    "Expected cumulative Acetaminophen guardrail alert"
  );
});

test("extractMedicationsFromText flags Iron + Thyroid spacing interaction", () => {
  const { interactionAlerts } = extractMedicationsFromText(SAMPLE_REPORTS[2].rawText);
  assert.ok(
    interactionAlerts.some((a) => a.includes("4 hours")),
    "Expected 4-hour Iron/Thyroid spacing alert"
  );
});

test("analyzeClinicalDocument returns valid structured output across all sample reports", async () => {
  for (const sample of SAMPLE_REPORTS) {
    const res = await analyzeClinicalDocument(sample.rawText, { readingLevel: "plain" });
    assert.equal(res.engine, "clinical-nlp-engine");
    assert.ok(res.analysis.doctorQuestions.length >= 2);
    assert.ok(res.analysis.careSchedule.length >= 2);
    assert.ok(res.analysis.redFlags.length >= 1);
  }
});

test("Custom clinical note parses Triglycerides, Potassium, WBC, Metformin & Lisinopril", async () => {
  const custom = `Triglycerides: 215 mg/dL\nPotassium: 4.3 mEq/L\nWBC: 6.4 K/uL\nMetformin 500 mg\nLisinopril 10 mg`;
  const res = await analyzeClinicalDocument(custom, { readingLevel: "detailed" });
  assert.equal(res.analysis.biomarkers.length, 3);
  assert.equal(res.analysis.medications.length, 2);
  assert.equal(res.analysis.biomarkers.find((b) => b.id === "triglycerides")?.status, "high");
});
