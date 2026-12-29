<div align="center">

# MedClarity

**Clinical Lab & Discharge AI Copilot — Calm, Visual Healthcare Clarity for Patients**

Built for **SLAY HACKS 2026** — *"Build Bold. Think Beyond. Create with AI."*

[![Live Demo](https://img.shields.io/badge/Live%20Demo-medclarityy.netlify.app-0F766E?style=for-the-badge&logo=netlify&logoColor=white)](https://medclarityy.netlify.app/)
[![GitHub Repo](https://img.shields.io/badge/GitHub-RaghavParasher%2Fmedclarity-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/RaghavParasher/medclarity)
[![Next.js 15](https://img.shields.io/badge/Next.js-15-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)

[**Launch Live App**](https://medclarityy.netlify.app/) · [**2:30 Demo Script**](./DEMO_SCRIPT.md) · [**Quick Start**](#quick-start) · [**API Reference**](#api-reference)

</div>

---

## Problem & Who It Helps

Patients leave clinics and hospitals with dense lab printouts and rushed discharge instructions packed with abbreviations (`HbA1c`, `eGFR`, `TSH`, `LDL`), confusing reference ranges, and easy-to-miss medication timing rules. Anxiety spikes while key follow-up questions go unasked.

**MedClarity** turns complex lab panels and discharge summaries into a **calm, editorial patient care plan**—complete with visual biomarker range gauges, medication safety checks, read-aloud audio, and actionable doctor-visit checklists—with **zero sign-in required**.

---

## System Architecture

```mermaid
flowchart LR
  A["Clinical Report Input<br/>Sample / Paste / .txt Upload"] --> B["POST /api/analyze"]
  B --> C{"AI Engine"}
  C -->|"API Key Present"| D["Gemini 2.5 Flash<br/>Strict Zod Schema"]
  C -->|"Zero-Key Mode"| E["Clinical Biomarker & NLP Engine<br/>13 Labs · 10 Medications"]
  D --> F["Calm Editorial Care Plan<br/>Range Gauges · Clarity Ring · 7-Day Plan"]
  E --> F
  F --> G["Listen Aloud · Print Plan · Markdown Export"]
```

---

## Judging Criteria Alignment (SLAY HACKS 2026)

| Criterion | How MedClarity Delivers | Key Implementation |
| --- | --- | --- |
| **Innovation & Creativity** | Replaces intimidating medical portals with visual reference-band gauges, an animated SVG Clarity Ring, and a 1-click Plain English ↔ Clinical Detail reading toggle. | [`BiomarkerGaugeCard.tsx`](./src/components/BiomarkerGaugeCard.tsx), [`MedClarityApp.tsx`](./src/components/MedClarityApp.tsx) |
| **Technical Execution** | Hybrid **Gemini AI** (`zod`-enforced `ClinicalAnalysisSchema`) + deterministic **13-biomarker / 10-medication Clinical NLP Engine** with drug-interaction rules (`Acetaminophen` daily cap, `Iron/Thyroid` 4h spacing). | [`clinicalAnalyzer.ts`](./src/lib/ai/clinicalAnalyzer.ts), [`biomarkerDb.ts`](./src/lib/ai/biomarkerDb.ts), [`types.ts`](./src/lib/types.ts) |
| **Design & User Experience** | Warm alabaster clinical-editorial palette (`#f6f5f0`), serif headings, tabular numbers, Listen Aloud (`SpeechSynthesis`), `.txt` upload, live 7-day progress bar, and print-ready care letterhead. | [`globals.css`](./src/app/globals.css), [`MedClarityApp.tsx`](./src/components/MedClarityApp.tsx) |
| **Presentation & Impact** | Live zero-sign-in Netlify deployment at [medclarityy.netlify.app](https://medclarityy.netlify.app/), responsible AI safety framing, and `5/5` passing unit tests. | [`medclarity.test.ts`](./tests/medclarity.test.ts), [`DEMO_SCRIPT.md`](./DEMO_SCRIPT.md) |

---

## Key Features

- **13 Supported Lab Biomarkers with Visual Range Gauges:** Plots `LDL`, `HDL`, `Triglycerides`, `HbA1c`, `Fasting Glucose`, `Vitamin D`, `Hemoglobin`, `Ferritin`, `TSH`, `eGFR`, `ALT`, `Potassium`, and `WBC` directly over green healthy target bands.
- **Medication Guide & Interaction Guardrails:** Extracts active medications (`Amoxicillin-Clavulanate`, `Ibuprofen`, `Acetaminophen`, `Atorvastatin`, `Vitamin D3`, `Ferrous Sulfate`, `Metformin`, `Lisinopril`, `Levothyroxine`, `Omeprazole`) and surfaces timing & spacing alerts.
- **Accessible Patient Controls:** Instant switch between **Plain English** and **Clinical Detail** (preserving your checked tasks), **Listen Aloud** audio summary, **Copy** doctor questions, **Print Plan**, and **Export** Markdown.
- **Zero-Key Demo + Live Gemini Mode:** Works immediately out of the box and upgrades seamlessly when `GEMINI_API_KEY` is provided in the header or `.env.local`.

---

## Quick Start

### Prerequisites
- Node.js `>= 22`

### Run Locally

```bash
git clone https://github.com/RaghavParasher/medclarity.git
cd medclarity
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

*(Optional)* Copy `.env.example` to `.env.local` and add `GEMINI_API_KEY` for live Gemini clinical analysis.

### Verification

```bash
npm run typecheck   # Strict TypeScript check (tsc --noEmit)
npm test            # 5 clinical biomarker, medication & analyzer tests
npm run build       # Production Next.js build
```

---

## API Reference

| Endpoint | Method | Description |
| --- | --- | --- |
| `/api/health` | `GET` | Service readiness, supported biomarker count & Gemini configuration check |
| `/api/analyze` | `POST` | Analyzes clinical text (`rawText`, `readingLevel`, optional `apiKey`) into structured `ClinicalAnalysisOutput` |

---

## Project Structure

```text
medclarity/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── analyze/route.ts       # Hybrid Gemini / Clinical NLP endpoint
│   │   │   └── health/route.ts        # Service health & capability check
│   │   ├── globals.css                # Warm alabaster editorial & print styles
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/
│   │   ├── BiomarkerGaugeCard.tsx     # Visual reference range spectrum card
│   │   └── MedClarityApp.tsx          # Editorial care dashboard, Clarity ring & audio
│   └── lib/
│       ├── ai/
│       │   ├── biomarkerDb.ts         # 13 lab specs, 10 meds, interactions & samples
│       │   └── clinicalAnalyzer.ts    # Gemini Zod-validated + deterministic analyzer
│       └── types.ts                   # Zod schemas & shared TypeScript interfaces
├── tests/
│   └── medclarity.test.ts             # 5 unit tests for parsing, interactions & analysis
├── DEMO_SCRIPT.md                     # 2:30 demo video walkthrough script
└── .env.example
```

---

<div align="center">

Built for **SLAY HACKS 2026** · [Live App](https://medclarityy.netlify.app/) · [Source Code](https://github.com/RaghavParasher/medclarity)

</div>
