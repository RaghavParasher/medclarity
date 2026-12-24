# MedClarity — Clinical Lab & Discharge AI Copilot

Built for **SLAY HACKS 2026** (*"Build Bold. Think Beyond. Create with AI."*).

**MedClarity** transforms dense medical lab panels, hospital discharge summaries, and medication lists into calm, accessible visual care plans—featuring **biomarker reference range gauges**, **drug-interaction alerts**, **plain-English vs. clinical-detail toggling**, **read-aloud audio**, **doctor-visit checklists**, and a **7-day care schedule**.

---

## Key Features

- **Visual Biomarker Reference Range Gauges:** Plots patient lab values (`LDL`, `HDL`, `HbA1c`, `Fasting Glucose`, `Vitamin D`, `Hemoglobin`, `Ferritin`, `TSH`, `eGFR`, `ALT`) directly against green optimal target bands.
- **Medication & Interaction Safety Checks:** Detects active discharge/chronic medications (`Amoxicillin-Clavulanate`, `Ibuprofen`, `Acetaminophen`, `Atorvastatin`, `Vitamin D3`, `Ferrous Sulfate`) and flags spacing/cumulative-dose precautions.
- **Hybrid AI + Zero-Key Clinical NLP Engine (`POST /api/analyze`):** Uses live **Google Gemini** (`gemini-2.5-flash`) with strict **Zod** schema validation (`ClinicalAnalysisSchema`) when a key is configured, and runs out of the box with zero keys via its deterministic clinical parser.
- **Accessibility-First Patient UX:** Reading-level toggle (**Plain English** vs. **Clinical Detail**), one-click **Listen Aloud** (`SpeechSynthesis`), `.txt` upload, printable layout (`window.print()`), and Markdown care-plan export.

---

## Quick Start & Verification

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

```bash
npm run typecheck   # Strict TypeScript check
npm test            # 4 clinical parser & analyzer tests
npm run build       # Production Next.js build
```
