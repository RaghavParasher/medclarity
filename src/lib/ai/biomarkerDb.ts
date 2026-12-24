import type {
  BiomarkerReading,
  BiomarkerStatus,
  MedicationItem,
  SampleReport
} from "../types.ts";

export interface BiomarkerRefSpec {
  id: string;
  name: string;
  aliases: RegExp[];
  unit: string;
  refMin: number;
  refMax: number;
  scaleMin: number;
  scaleMax: number;
  plainLow: string;
  plainOptimal: string;
  plainHigh: string;
  detailedNote: string;
  nextStepAbnormal: string;
}

export const BIOMARKER_SPECS: BiomarkerRefSpec[] = [
  {
    id: "ldl",
    name: "LDL Cholesterol",
    aliases: [/\bldl(?:-c)?\b/i, /\blow[- ]density lipoprotein\b/i],
    unit: "mg/dL",
    refMin: 0,
    refMax: 100,
    scaleMin: 30,
    scaleMax: 220,
    plainLow: "Your LDL cholesterol is very low, which is generally protective for arteries.",
    plainOptimal: "Your LDL ('carrier' cholesterol) is in the heart-healthy optimal range.",
    plainHigh:
      "Your LDL cholesterol is above the optimal target. Over time, excess LDL can slowly build up inside blood vessel walls.",
    detailedNote:
      "Primary atherogenic lipoprotein; target <100 mg/dL for general prevention (<70 mg/dL in higher-risk cohorts).",
    nextStepAbnormal:
      "Discuss soluble fiber intake, saturated fat reduction, and whether a repeat lipid check in 3 months makes sense."
  },
  {
    id: "hdl",
    name: "HDL Cholesterol",
    aliases: [/\bhdl(?:-c)?\b/i, /\bhigh[- ]density lipoprotein\b/i],
    unit: "mg/dL",
    refMin: 45,
    refMax: 95,
    scaleMin: 20,
    scaleMax: 110,
    plainLow:
      "Your HDL ('protective' cholesterol) is slightly low, meaning less cleanup support for blood vessels.",
    plainOptimal: "Your HDL cholesterol is in a healthy protective range.",
    plainHigh: "Your HDL cholesterol is high, typically favorable alongside balanced triglycerides.",
    detailedNote: "Reverse cholesterol transport lipoprotein; >=45 mg/dL generally supports vascular protection.",
    nextStepAbnormal: "Regular brisk aerobic movement (150 min/week) and healthy unsaturated fats can help raise HDL."
  },
  {
    id: "hba1c",
    name: "Hemoglobin A1c",
    aliases: [/\bhba1c\b/i, /\ba1c\b/i, /\bglycated hemoglobin\b/i],
    unit: "%",
    refMin: 4.2,
    refMax: 5.6,
    scaleMin: 3.8,
    scaleMax: 9.5,
    plainLow: "Your 3-month average blood sugar is on the lower side.",
    plainOptimal: "Your 3-month average blood sugar is right in the normal range.",
    plainHigh:
      "Your 3-month average blood sugar is above 5.6%. Values between 5.7% and 6.4% fall in the pre-diabetes range—a great window for early lifestyle shifts.",
    detailedNote: "Reflects mean plasma glucose over ~90-120 days via hemoglobin glycation (5.7-6.4% pre-diabetes; >=6.5% diabetes range).",
    nextStepAbnormal: "Ask your clinician about pairing protein/fiber with carbohydrates and re-checking A1c in 3-6 months."
  },
  {
    id: "glucose",
    name: "Fasting Glucose",
    aliases: [/\bfasting glucose\b/i, /\bglucose\b/i],
    unit: "mg/dL",
    refMin: 70,
    refMax: 99,
    scaleMin: 50,
    scaleMax: 180,
    plainLow: "Your blood sugar at the time of the draw was below normal fasting range.",
    plainOptimal: "Your fasting blood sugar is healthy and steady.",
    plainHigh: "Your blood sugar was higher than the typical fasting upper limit of 99 mg/dL.",
    detailedNote: "Plasma glucose measured after >=8h fast (100-125 mg/dL impaired fasting glucose).",
    nextStepAbnormal: "Confirm whether the sample was strictly fasted and review alongside Hemoglobin A1c."
  },
  {
    id: "vitd",
    name: "Vitamin D (25-OH)",
    aliases: [/\bvitamin d\b/i, /\b25-oh\b/i, /\bvit d\b/i],
    unit: "ng/mL",
    refMin: 30,
    refMax: 80,
    scaleMin: 5,
    scaleMax: 100,
    plainLow:
      "Your Vitamin D level is low, which is very common indoors and can affect energy, mood, and bone strength.",
    plainOptimal: "Your Vitamin D stores are well stocked for bone and immune health.",
    plainHigh: "Your Vitamin D level is above the typical reference upper limit.",
    detailedNote: "25-hydroxyvitamin D; <20 ng/mL indicates deficiency, 20-29 insufficiency, 30-80 sufficient.",
    nextStepAbnormal: "Ask your doctor or pharmacist what daily Vitamin D3 dose is right for your baseline."
  },
  {
    id: "hemoglobin",
    name: "Hemoglobin",
    aliases: [/\bhemoglobin\b/i, /\bhgb\b/i],
    unit: "g/dL",
    refMin: 12.0,
    refMax: 16.5,
    scaleMin: 7.0,
    scaleMax: 19.0,
    plainLow:
      "Your oxygen-carrying hemoglobin is lower than usual, which often explains fatigue, shortness of breath, or feeling cold.",
    plainOptimal: "Your hemoglobin is healthy, carrying oxygen smoothly throughout your body.",
    plainHigh: "Your hemoglobin is slightly elevated above the reference ceiling.",
    detailedNote: "Oxygen-binding protein in erythrocytes; low levels alongside low ferritin point toward iron-deficiency anemia.",
    nextStepAbnormal: "Review iron studies (ferritin) and dietary/supplement options with your clinician."
  },
  {
    id: "ferritin",
    name: "Ferritin (Iron Stores)",
    aliases: [/\bferritin\b/i],
    unit: "ng/mL",
    refMin: 20,
    refMax: 200,
    scaleMin: 0,
    scaleMax: 250,
    plainLow:
      "Your stored iron (ferritin) is running low—like a fuel tank near reserve—even before full symptoms peak.",
    plainOptimal: "Your stored iron reserves are in a comfortable range.",
    plainHigh: "Your ferritin is elevated; this can reflect high iron or temporary inflammation.",
    detailedNote: "Intracellular iron-storage protein; <15-20 ng/mL strongly correlates with depleted iron stores.",
    nextStepAbnormal: "Ask whether iron-rich foods with Vitamin C or targeted supplementation is recommended."
  },
  {
    id: "tsh",
    name: "TSH (Thyroid)",
    aliases: [/\btsh\b/i, /\bthyroid[- ]stimulating\b/i],
    unit: "mIU/L",
    refMin: 0.4,
    refMax: 4.5,
    scaleMin: 0,
    scaleMax: 10.0,
    plainLow: "Your TSH is low, which can happen when thyroid hormone output is running fast.",
    plainOptimal: "Your thyroid signaling hormone (TSH) is well balanced.",
    plainHigh:
      "Your TSH is elevated above 4.5 mIU/L, meaning your brain is nudging a slightly sluggish thyroid to work harder.",
    detailedNote: "Pituitary thyrotropin; elevated TSH warrants checking Free T4 to differentiate subclinical vs overt hypothyroidism.",
    nextStepAbnormal: "Ask your clinician about checking Free T4 and repeating TSH in 6-8 weeks."
  },
  {
    id: "egfr",
    name: "eGFR (Kidney Filter)",
    aliases: [/\begfr\b/i],
    unit: "mL/min",
    refMin: 60,
    refMax: 120,
    scaleMin: 15,
    scaleMax: 130,
    plainLow: "Your kidney filtration estimate is below 60; follow-up hydration and kidney checks are helpful.",
    plainOptimal: "Your kidneys are filtering cleanly at a healthy rate.",
    plainHigh: "Your kidney filtration rate is well within the healthy range.",
    detailedNote: "Estimated glomerular filtration rate; >=60 mL/min/1.73m² indicates preserved filtration.",
    nextStepAbnormal: "Review blood pressure, hydration, and avoid unnecessary NSAIDs until discussed with your doctor."
  },
  {
    id: "alt",
    name: "ALT (Liver Enzyme)",
    aliases: [/\balt\b/i],
    unit: "U/L",
    refMin: 7,
    refMax: 45,
    scaleMin: 0,
    scaleMax: 120,
    plainLow: "Your ALT liver enzyme is comfortably low.",
    plainOptimal: "Your ALT liver enzyme is calm and within normal range.",
    plainHigh: "Your ALT liver enzyme is elevated above 45 U/L, which can happen with medications, fatty liver, or recent viral stress.",
    detailedNote: "Alanine aminotransferase; hepatocellular marker sensitive to medications, alcohol, or metabolic steatosis.",
    nextStepAbnormal: "Review over-the-counter pain relievers (like acetaminophen) and supplements with your clinician."
  },
  {
    id: "triglycerides",
    name: "Triglycerides",
    aliases: [/\btriglycerides?\b/i],
    unit: "mg/dL",
    refMin: 0,
    refMax: 150,
    scaleMin: 30,
    scaleMax: 350,
    plainLow: "Your blood triglycerides are low, which is generally favorable.",
    plainOptimal: "Your triglycerides (blood fats from meals/sugars) are in the healthy range.",
    plainHigh: "Your triglycerides are above 150 mg/dL, often linked to refined carbs, alcohol, or sweet drinks.",
    detailedNote: "Fasting serum triglycerides; <150 mg/dL normal, 150-199 borderline high, >=200 high.",
    nextStepAbnormal: "Cutting sugary drinks, adding omega-3 rich fish, and brisk walking often lowers triglycerides quickly."
  },
  {
    id: "potassium",
    name: "Potassium",
    aliases: [/\bpotassium\b/i, /\bk\+\b/i],
    unit: "mEq/L",
    refMin: 3.5,
    refMax: 5.1,
    scaleMin: 2.5,
    scaleMax: 6.2,
    plainLow: "Your potassium electrolyte level is slightly low, which can cause muscle cramps or fatigue.",
    plainOptimal: "Your potassium electrolyte balance is steady for nerve and heart rhythm.",
    plainHigh: "Your potassium level is above 5.1 mEq/L; verify whether the lab draw had hemolysis or check medications.",
    detailedNote: "Serum potassium; narrow physiologic window (3.5-5.1 mEq/L) important for cardiac conduction.",
    nextStepAbnormal: "Ask your clinician whether a repeat draw or medication review (e.g., ACE inhibitors/diuretics) is needed."
  },
  {
    id: "wbc",
    name: "White Blood Cells (WBC)",
    aliases: [/\bwbc\b/i, /\bwhite blood cell/i],
    unit: "K/uL",
    refMin: 4.0,
    refMax: 11.0,
    scaleMin: 1.5,
    scaleMax: 18.0,
    plainLow: "Your white blood cell count is slightly below average; mild dips can follow viral recovery.",
    plainOptimal: "Your immune white blood cell count is calm and in the normal range.",
    plainHigh: "Your white blood cell count is elevated, which commonly happens when your immune system fights infection or inflammation.",
    detailedNote: "Total leukocyte count (4.0-11.0 K/uL); interpret alongside fever, differential, and clinical exam.",
    nextStepAbnormal: "Share any recent fevers, sore throat, or healing wounds with your doctor."
  }
];

export const SAMPLE_REPORTS: SampleReport[] = [
  {
    id: "metabolic-lipid",
    label: "Annual Metabolic & Lipid Panel",
    category: "Preventive Lab",
    subtitle: "Elevated LDL, borderline HbA1c, low Vitamin D",
    rawText: `PATIENT LAB REPORT — OUTPATIENT PREVENTIVE PANEL
LDL Cholesterol: 168 mg/dL (Ref: < 100) HIGH
HDL Cholesterol: 51 mg/dL (Ref: > 45)
Hemoglobin A1c: 6.1 % (Ref: 4.2 - 5.6) HIGH
Fasting Glucose: 104 mg/dL (Ref: 70 - 99)
Vitamin D (25-OH): 19 ng/mL (Ref: 30 - 80) LOW
eGFR: 96 mL/min (Ref: >= 60)
ALT: 24 U/L (Ref: 7 - 45)

CURRENT MEDS / NOTES:
- Atorvastatin 10 mg once daily in the evening (newly discussed)
- Vitamin D3 2000 IU with breakfast`
  },
  {
    id: "post-op-discharge",
    label: "Hospital Discharge Summary",
    category: "Discharge & Meds",
    subtitle: "Post-laparoscopic recovery, antibiotic + pain meds",
    rawText: `HOSPITAL DISCHARGE SUMMARY — DAY 1 POST-OP LAPAROSCOPIC APPENDECTOMY
Patient recovering well, afebrile at discharge, tolerating soft diet.

DISCHARGE MEDICATIONS:
1. Amoxicillin-Clavulanate 875 mg — Take 1 tablet twice daily with food for 5 days.
2. Ibuprofen 400 mg — Take every 6 hours as needed for incision soreness (with food).
3. Acetaminophen 500 mg — Take every 6 hours as needed; do not exceed 3000 mg/day.

INSTRUCTIONS & WARNING SIGNS:
Keep incision clean and dry for 48 hours. No heavy lifting (>10 lbs) for 2 weeks.
Return to urgent care or call surgeon immediately for fever > 100.4 F, spreading redness or pus at incision, severe abdominal pain, or persistent vomiting.`
  },
  {
    id: "fatigue-thyroid-cbc",
    label: "Fatigue, Thyroid & Iron Workup",
    category: "Endocrine & CBC",
    subtitle: "Low Hemoglobin, depleted Ferritin, elevated TSH",
    rawText: `CLINICAL DIAGNOSTIC LAB — FATIGUE & COLD INTOLERANCE WORKUP
Hemoglobin: 10.4 g/dL (Ref: 12.0 - 16.5) LOW
Ferritin: 11 ng/mL (Ref: 20 - 200) LOW
TSH: 6.8 mIU/L (Ref: 0.4 - 4.5) HIGH
Vitamin D (25-OH): 34 ng/mL (Ref: 30 - 80)

NOTES:
- Ferrous Sulfate 325 mg every other morning on empty stomach with orange juice (separate from thyroid meds by 4 hours).
- Follow up in 2 weeks to review Free T4 and iron plan.`
  }
];

function classifyStatus(value: number, spec: BiomarkerRefSpec): BiomarkerStatus {
  if (value < spec.refMin) return "low";
  if (value <= spec.refMax) return "optimal";
  const borderlineThreshold = spec.refMax + (spec.refMax - spec.refMin || spec.refMax) * 0.15;
  if (value <= borderlineThreshold) return "borderline";
  return "high";
}

export function extractBiomarkersFromText(rawText: string): BiomarkerReading[] {
  const lines = rawText.split(/\r?\n/);
  const found = new Map<string, BiomarkerReading>();

  for (const line of lines) {
    for (const spec of BIOMARKER_SPECS) {
      if (found.has(spec.id)) continue;
      if (!spec.aliases.some((re) => re.test(line))) continue;

      // Match first numeric value after colon or alias
      const afterAlias = line.split(/[:\-–]/).slice(1).join(" ") || line;
      const numMatch = afterAlias.match(/(\d+(?:\.\d+)?)/);
      if (!numMatch?.[1]) continue;
      const value = Number(numMatch[1]);
      if (!Number.isFinite(value)) continue;

      const status = classifyStatus(value, spec);
      const plainExplanation =
        status === "low"
          ? spec.plainLow
          : status === "optimal"
          ? spec.plainOptimal
          : spec.plainHigh;

      found.set(spec.id, {
        id: spec.id,
        name: spec.name,
        value,
        unit: spec.unit,
        refMin: spec.refMin,
        refMax: spec.refMax,
        scaleMin: spec.scaleMin,
        scaleMax: spec.scaleMax,
        status,
        plainExplanation,
        detailedNote: spec.detailedNote,
        nextStep:
          status === "optimal"
            ? "Keep up your current routine—no immediate adjustment flagged."
            : spec.nextStepAbnormal
      });
    }
  }

  return Array.from(found.values());
}

export function extractMedicationsFromText(rawText: string): {
  medications: MedicationItem[];
  interactionAlerts: string[];
} {
  const lower = rawText.toLowerCase();
  const medications: MedicationItem[] = [];
  const interactionAlerts: string[] = [];

  if (/amoxicillin/.test(lower)) {
    medications.push({
      name: "Amoxicillin-Clavulanate",
      dose: "875 mg",
      timing: "With Food",
      purpose: "Antibiotic to prevent post-operative bacterial infection",
      caution: "Finish the full 5-day course even if you feel better; take with a meal to protect your stomach."
    });
  }
  if (/ibuprofen/.test(lower)) {
    medications.push({
      name: "Ibuprofen",
      dose: "400 mg",
      timing: "With Food",
      purpose: "Anti-inflammatory pain relief for incision soreness",
      caution: "Take with food or milk; avoid doubling with other NSAIDs (like naproxen)."
    });
  }
  if (/acetaminophen|tylenol|paracetamol/.test(lower)) {
    medications.push({
      name: "Acetaminophen",
      dose: "500 mg",
      timing: "As Needed",
      purpose: "Pain and fever control",
      caution: "Keep total daily dose under 3,000 mg across all cold or pain medicines."
    });
  }
  if (/atorvastatin|statin/.test(lower)) {
    medications.push({
      name: "Atorvastatin",
      dose: "10 mg",
      timing: "Evening",
      purpose: "Helps lower LDL cholesterol and protect artery walls",
      caution: "Avoid large amounts of grapefruit juice; report unexplained muscle aches."
    });
  }
  if (/vitamin d3|cholecalciferol/.test(lower)) {
    medications.push({
      name: "Vitamin D3",
      dose: "2,000 IU",
      timing: "Morning",
      purpose: "Replenishes Vitamin D stores for bone, muscle & immune health",
      caution: "Absorbs best alongside a meal containing healthy fats."
    });
  }
  if (/ferrous|iron/.test(lower)) {
    medications.push({
      name: "Ferrous Sulfate (Iron)",
      dose: "325 mg",
      timing: "Morning",
      purpose: "Rebuilds depleted iron stores (ferritin) and hemoglobin",
      caution: "Take with Vitamin C / orange juice; keep 4 hours apart from thyroid meds, calcium, or coffee."
    });
  }
  if (/metformin/.test(lower)) {
    medications.push({
      name: "Metformin",
      dose: "500 mg",
      timing: "With Food",
      purpose: "Improves insulin sensitivity and helps steady blood sugar",
      caution: "Take with a meal to minimize stomach upset; stay well hydrated."
    });
  }
  if (/lisinopril/.test(lower)) {
    medications.push({
      name: "Lisinopril",
      dose: "10 mg",
      timing: "Morning",
      purpose: "Relaxes blood vessels to protect blood pressure and kidneys",
      caution: "Rise slowly if feeling lightheaded; report a persistent dry cough or swelling."
    });
  }
  if (/levothyroxine|synthroid/.test(lower)) {
    medications.push({
      name: "Levothyroxine",
      dose: "50 mcg",
      timing: "Morning",
      purpose: "Replaces missing thyroid hormone to restore energy and metabolism",
      caution: "Take on an empty stomach with water 30-60 minutes before breakfast; separate 4 hours from iron/calcium."
    });
  }
  if (/omeprazole/.test(lower)) {
    medications.push({
      name: "Omeprazole",
      dose: "20 mg",
      timing: "Morning",
      purpose: "Reduces stomach acid to protect the esophagus and stomach lining",
      caution: "Best taken 30 minutes before your first meal of the day."
    });
  }

  if (/ibuprofen/.test(lower) && /acetaminophen/.test(lower)) {
    interactionAlerts.push(
      "Staggering Ibuprofen and Acetaminophen is common after surgery, but never combine Ibuprofen with other NSAIDs (naproxen/aspirin) and track total daily Acetaminophen (< 3,000 mg)."
    );
  }
  if ((/ferrous|iron/.test(lower) && /tsh|thyroid|levothyroxine/.test(lower))) {
    interactionAlerts.push(
      "Iron supplements block thyroid hormone absorption in the gut—separate iron and any thyroid medication by at least 4 hours."
    );
  }
  if (/amoxicillin/.test(lower)) {
    interactionAlerts.push(
      "Antibiotics can occasionally cause mild stomach upset or yeast changes; stay hydrated and call if watery diarrhea or rash appears."
    );
  }

  return { medications, interactionAlerts };
}
