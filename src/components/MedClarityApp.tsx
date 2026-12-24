"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ClipboardList,
  Copy,
  Download,
  FileText,
  HeartPulse,
  KeyRound,
  MessageCircleQuestion,
  Pill,
  Printer,
  ShieldAlert,
  Sparkles,
  Upload,
  Volume2,
  VolumeX
} from "lucide-react";
import { BiomarkerGaugeCard } from "@/components/BiomarkerGaugeCard";
import { SAMPLE_REPORTS } from "@/lib/ai/biomarkerDb";
import type { ClinicalAnalysisOutput, ReadingLevel } from "@/lib/types";

interface MedClarityAppProps {
  initialAnalysis: ClinicalAnalysisOutput;
  initialEngine: string;
}

const CUSTOM_DEMO_NOTE = `FOLLOW-UP CLINIC NOTE:
Triglycerides: 215 mg/dL (Ref: < 150) HIGH
Potassium: 4.3 mEq/L (Ref: 3.5 - 5.1)
WBC: 6.4 K/uL (Ref: 4.0 - 11.0)
Hemoglobin A1c: 6.3 % (Ref: 4.2 - 5.6)

MEDICATIONS:
- Metformin 500 mg with dinner
- Lisinopril 10 mg every morning`;

export function MedClarityApp({
  initialAnalysis,
  initialEngine
}: MedClarityAppProps) {
  const [selectedSampleId, setSelectedSampleId] = useState<string>(SAMPLE_REPORTS[0].id);
  const [rawText, setRawText] = useState<string>(SAMPLE_REPORTS[0].rawText);
  const [readingLevel, setReadingLevel] = useState<ReadingLevel>("plain");
  const [apiKey, setApiKey] = useState<string>("");
  const [showKeyInput, setShowKeyInput] = useState<boolean>(false);

  const [analysis, setAnalysis] = useState<ClinicalAnalysisOutput>(initialAnalysis);
  const [engine, setEngine] = useState<string>(initialEngine);
  const [analyzing, setAnalyzing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [checkedTasks, setCheckedTasks] = useState<Record<string, boolean>>({});
  const [checkedQuestions, setCheckedQuestions] = useState<Record<number, boolean>>({});
  const [speaking, setSpeaking] = useState<boolean>(false);
  const [copiedQuestions, setCopiedQuestions] = useState<boolean>(false);

  async function runAnalysis(
    textToAnalyze: string,
    level: ReadingLevel,
    preserveChecks = false
  ) {
    if (!textToAnalyze.trim()) return;
    setAnalyzing(true);
    setError(null);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rawText: textToAnalyze,
          readingLevel: level,
          apiKey: apiKey.trim() || undefined
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Analysis failed");
      setAnalysis(data.analysis);
      setEngine(data.engine);
      if (!preserveChecks) {
        setCheckedTasks({});
        setCheckedQuestions({});
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not analyze clinical text");
    } finally {
      setAnalyzing(false);
    }
  }

  function handleSelectSample(sampleId: string) {
    const sample = SAMPLE_REPORTS.find((s) => s.id === sampleId);
    if (!sample) return;
    setSelectedSampleId(sample.id);
    setRawText(sample.rawText);
    runAnalysis(sample.rawText, readingLevel, false);
  }

  function handleLoadCustomDemo() {
    setSelectedSampleId("custom");
    setRawText(CUSTOM_DEMO_NOTE);
    runAnalysis(CUSTOM_DEMO_NOTE, readingLevel, false);
  }

  function handleReadingLevelSwitch(nextLevel: ReadingLevel) {
    setReadingLevel(nextLevel);
    runAnalysis(rawText, nextLevel, true);
  }

  function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === "string" ? reader.result : "";
      if (text.trim().length >= 10) {
        setSelectedSampleId("custom");
        setRawText(text);
        runAnalysis(text, readingLevel, false);
      }
    };
    reader.readAsText(file);
  }

  function toggleReadAloud() {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    const text = `${analysis.reportTitle}. ${analysis.headlineSummary}`;
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = 0.96;
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utter);
  }

  function copyDoctorQuestions() {
    const text = analysis.doctorQuestions.map((q, i) => `${i + 1}. ${q}`).join("\n");
    navigator.clipboard?.writeText(text);
    setCopiedQuestions(true);
    setTimeout(() => setCopiedQuestions(false), 1800);
  }

  function exportCarePlanMarkdown() {
    const md = `# ${analysis.reportTitle}

${analysis.headlineSummary}

## Lab Biomarkers
${
  analysis.biomarkers.length > 0
    ? analysis.biomarkers
        .map(
          (b) =>
            `- **${b.name}:** ${b.value} ${b.unit} (${b.status.toUpperCase()}, ref ${b.refMin}-${b.refMax}) — ${b.plainExplanation}`
        )
        .join("\n")
    : "- None listed"
}

## Medications
${
  analysis.medications.length > 0
    ? analysis.medications
        .map((m) => `- **${m.name} (${m.dose}, ${m.timing}):** ${m.purpose}. *Caution: ${m.caution}*`)
        .join("\n")
    : "- None listed"
}

## Questions for Your Doctor
${analysis.doctorQuestions.map((q) => `- [ ] ${q}`).join("\n")}

## Warning Signs (Seek Care Promptly)
${analysis.redFlags.map((r) => `- ${r}`).join("\n")}
`;
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "medclarity-care-plan.md";
    a.click();
    URL.revokeObjectURL(url);
  }

  const completedTasksCount = useMemo(
    () => analysis.careSchedule.filter((t) => checkedTasks[t.id]).length,
    [analysis.careSchedule, checkedTasks]
  );

  const followUpCount = useMemo(
    () => analysis.biomarkers.filter((b) => b.status !== "optimal").length,
    [analysis.biomarkers]
  );

  const taskProgressPct =
    analysis.careSchedule.length > 0
      ? Math.round((completedTasksCount / analysis.careSchedule.length) * 100)
      : 0;

  const ringCircumference = 2 * Math.PI * 24;
  const ringOffset =
    ringCircumference - (analysis.clarityScore / 100) * ringCircumference;

  const toneConfig =
    analysis.overallTone === "reassuring"
      ? {
          pill: "border-emerald-200 bg-emerald-50 text-emerald-800",
          label: "Reassuring Snapshot"
        }
      : analysis.overallTone === "attention"
      ? {
          pill: "border-amber-200 bg-amber-50 text-amber-800",
          label: "Follow-Up Recommended"
        }
      : {
          pill: "border-rose-200 bg-rose-50 text-rose-800",
          label: "Prompt Review Needed"
        };

  return (
    <div className="min-h-screen bg-[#f6f5f0] text-[#142029]">
      {/* Print-Only Header */}
      <div className="hidden print:block border-b border-slate-300 px-6 py-4 mb-4">
        <div className="font-serif text-xl font-bold text-slate-900">
          MedClarity — Patient Care Summary
        </div>
        <div className="text-xs text-slate-500">
          Educational clarity printout · Always confirm decisions with your licensed clinician
        </div>
      </div>

      {/* Refined Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#e6e3da] bg-[#fbfaf7]/90 backdrop-blur-md no-print">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-3.5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-700 to-emerald-600 text-white shadow-sm">
              <HeartPulse className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-serif text-lg font-bold tracking-tight text-slate-900">
                  MedClarity
                </span>
                <span className="rounded-full border border-teal-700/20 bg-teal-50 px-2.5 py-0.5 text-[11px] font-medium text-teal-800">
                  Patient Health Copilot
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Turn complex labs &amp; discharge notes into calm, visual care plans
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            {/* Reading Level Segmented Control */}
            <div className="inline-flex rounded-xl border border-[#e2dfd5] bg-[#f1efe8] p-0.5">
              <button
                type="button"
                onClick={() => handleReadingLevelSwitch("plain")}
                className={`rounded-lg px-3 py-1.5 font-medium transition ${
                  readingLevel === "plain"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Plain English
              </button>
              <button
                type="button"
                onClick={() => handleReadingLevelSwitch("detailed")}
                className={`rounded-lg px-3 py-1.5 font-medium transition ${
                  readingLevel === "detailed"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Clinical Detail
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowKeyInput((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 font-medium transition ${
                apiKey
                  ? "border-teal-300 bg-teal-50 text-teal-800"
                  : "border-[#e2dfd5] bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              <KeyRound className="h-3.5 w-3.5" />
              {apiKey ? "Gemini Live" : "Gemini Key"}
            </button>

            <button
              type="button"
              onClick={exportCarePlanMarkdown}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#e2dfd5] bg-white px-3 py-2 font-medium text-slate-700 hover:bg-slate-50"
            >
              <Download className="h-3.5 w-3.5" />
              Export
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-3.5 py-2 font-semibold text-white shadow-sm hover:bg-teal-800"
            >
              <Printer className="h-3.5 w-3.5" />
              Print Plan
            </button>
          </div>
        </div>

        {showKeyInput && (
          <div className="border-t border-[#e6e3da] bg-[#f1efe8] px-5 py-2.5">
            <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-2 text-xs">
              <span className="font-medium text-slate-700">
                Optional Gemini API Key (works with zero keys using built-in Clinical NLP Engine):
              </span>
              <input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="AIza..."
                className="w-72 rounded-lg border border-[#d6d2c6] bg-white px-3 py-1 text-xs focus:border-teal-600 focus:outline-none"
              />
            </div>
          </div>
        )}
      </header>

      <main className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-5 py-6 lg:grid-cols-12">
        {/* Left Clinical Document Input Column */}
        <aside className="lg:col-span-4 space-y-4 no-print">
          <div className="rounded-3xl border border-[#e6e3da] bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04),0_12px_28px_-14px_rgba(15,23,42,0.08)] space-y-4">
            <div>
              <h2 className="font-serif text-base font-bold text-slate-900">
                1. Choose or Paste Report
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Try a realistic clinical sample or paste your own lab values / discharge note.
              </p>
            </div>

            <div className="space-y-2">
              {SAMPLE_REPORTS.map((sample) => {
                const active = selectedSampleId === sample.id;
                return (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => handleSelectSample(sample.id)}
                    className={`w-full rounded-2xl border p-3 text-left transition ${
                      active
                        ? "border-teal-600 bg-teal-50/70 shadow-sm"
                        : "border-[#ebe8df] bg-[#faf9f5] hover:border-teal-600/40"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-900">
                        {sample.label}
                      </span>
                      <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-medium text-teal-800 border border-teal-700/15">
                        {sample.category}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-500">{sample.subtitle}</p>
                  </button>
                );
              })}
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="font-medium text-slate-700 flex items-center gap-1.5">
                  <FileText className="h-3.5 w-3.5 text-teal-700" />
                  Clinical Text
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleLoadCustomDemo}
                    className="rounded-lg border border-[#e2dfd5] bg-[#faf9f5] px-2.5 py-1 text-[11px] font-medium text-teal-800 hover:bg-teal-50"
                  >
                    Try Custom Note
                  </button>
                  <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#e2dfd5] bg-[#faf9f5] px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100">
                    <Upload className="h-3 w-3" />
                    Load .txt
                    <input
                      type="file"
                      accept=".txt,.md,.csv"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
              <textarea
                rows={8}
                value={rawText}
                onChange={(e) => {
                  setSelectedSampleId("custom");
                  setRawText(e.target.value);
                }}
                className="w-full rounded-2xl border border-[#e2dfd5] bg-[#faf9f5] p-3 font-mono text-[11px] leading-relaxed text-slate-800 focus:border-teal-600 focus:bg-white focus:outline-none"
              />
            </div>

            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                {error}
              </div>
            )}

            <button
              type="button"
              onClick={() => runAnalysis(rawText, readingLevel, false)}
              disabled={analyzing || rawText.trim().length < 10}
              className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-teal-700 px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-teal-800 disabled:opacity-50 transition"
            >
              <Sparkles className="h-4 w-4" />
              {analyzing ? "Translating Clinical Note..." : "Translate Into Clear Care Plan"}
            </button>
          </div>

          {/* Responsible AI Disclaimer */}
          <div className="rounded-2xl border border-[#e6e3da] bg-[#fbfaf7] p-4 text-[11px] leading-relaxed text-slate-600">
            <strong className="text-slate-800">Responsible Health AI:</strong> MedClarity translates
            clinical terminology into plain language to help you prepare for appointments. It does
            not diagnose conditions or replace licensed medical advice.
          </div>
        </aside>

        {/* Right Patient-Centered Care Dashboard */}
        <section className="lg:col-span-8 space-y-6">
          {/* Executive Summary Hero Card with Clarity SVG Ring */}
          <div className="rounded-3xl border border-[#e6e3da] bg-gradient-to-br from-white via-white to-teal-50/40 p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04),0_12px_28px_-14px_rgba(15,23,42,0.08)]">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-2 max-w-xl">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full border px-3 py-0.5 text-[11px] font-semibold ${toneConfig.pill}`}
                  >
                    {toneConfig.label}
                  </span>
                  <span className="rounded-full border border-[#e2dfd5] bg-[#faf9f5] px-2.5 py-0.5 font-mono text-[10px] text-slate-500">
                    {engine}
                  </span>
                </div>
                <h1 className="font-serif text-2xl font-bold tracking-tight text-slate-900">
                  {analysis.reportTitle}
                </h1>
                <p className="text-sm leading-relaxed text-slate-700">
                  {analysis.headlineSummary}
                </p>
              </div>

              <div className="flex items-center gap-3 no-print">
                {/* SVG Clarity Ring */}
                <div className="relative flex h-16 w-16 items-center justify-center">
                  <svg className="h-16 w-16 -rotate-90" viewBox="0 0 56 56">
                    <circle
                      cx="28"
                      cy="28"
                      r="24"
                      fill="none"
                      stroke="#e6e3da"
                      strokeWidth="4"
                    />
                    <circle
                      cx="28"
                      cy="28"
                      r="24"
                      fill="none"
                      stroke="#0f766e"
                      strokeWidth="4"
                      strokeLinecap="round"
                      strokeDasharray={ringCircumference}
                      strokeDashoffset={ringOffset}
                      className="transition-all duration-700"
                    />
                  </svg>
                  <div className="absolute text-center">
                    <div className="font-mono text-xs font-bold text-teal-800">
                      {analysis.clarityScore}
                    </div>
                    <div className="text-[8px] uppercase tracking-wider text-slate-500">
                      Clarity
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={toggleReadAloud}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-medium transition ${
                    speaking
                      ? "border-teal-600 bg-teal-50 text-teal-800"
                      : "border-[#e2dfd5] bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {speaking ? (
                    <>
                      <VolumeX className="h-4 w-4 text-teal-700" />
                      Stop Audio
                    </>
                  ) : (
                    <>
                      <Volume2 className="h-4 w-4 text-teal-700" />
                      Listen Aloud
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Editorial Snapshot Strip */}
            <div className="mt-5 grid grid-cols-3 gap-3 border-t border-[#ece9e1] pt-4 text-xs">
              <div className="rounded-2xl bg-[#faf9f5] px-3.5 py-2.5 border border-[#ece9e1]">
                <div className="text-[11px] text-slate-500">Biomarkers Checked</div>
                <div className="mt-0.5 font-mono text-lg font-bold text-slate-900">
                  {analysis.biomarkers.length}
                </div>
              </div>
              <div className="rounded-2xl bg-[#faf9f5] px-3.5 py-2.5 border border-[#ece9e1]">
                <div className="text-[11px] text-slate-500">Needs Follow-Up</div>
                <div
                  className={`mt-0.5 font-mono text-lg font-bold ${
                    followUpCount > 0 ? "text-amber-700" : "text-emerald-700"
                  }`}
                >
                  {followUpCount}
                </div>
              </div>
              <div className="rounded-2xl bg-[#faf9f5] px-3.5 py-2.5 border border-[#ece9e1]">
                <div className="text-[11px] text-slate-500">Meds &amp; Alerts</div>
                <div className="mt-0.5 font-mono text-lg font-bold text-teal-800">
                  {analysis.medications.length + analysis.interactionAlerts.length}
                </div>
              </div>
            </div>
          </div>

          {/* Biomarker Visual Gauges */}
          {analysis.biomarkers.length > 0 && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-serif text-lg font-bold text-slate-900">
                  Your Lab Markers Explained ({analysis.biomarkers.length})
                </h2>
                <span className="text-xs text-slate-500">
                  Green band shows standard healthy reference range
                </span>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {analysis.biomarkers.map((marker) => (
                  <BiomarkerGaugeCard
                    key={marker.id}
                    marker={marker}
                    readingLevel={readingLevel}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Medications & Interaction Alerts */}
          {(analysis.medications.length > 0 || analysis.interactionAlerts.length > 0) && (
            <div className="rounded-3xl border border-[#e6e3da] bg-white p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04),0_12px_28px_-14px_rgba(15,23,42,0.08)] space-y-4">
              <div className="flex items-center gap-2">
                <Pill className="h-5 w-5 text-teal-700" />
                <h2 className="font-serif text-lg font-bold text-slate-900">
                  Medication Guide &amp; Safety Checks
                </h2>
              </div>

              {analysis.interactionAlerts.length > 0 && (
                <div className="space-y-2">
                  {analysis.interactionAlerts.map((alert, i) => (
                    <div
                      key={i}
                      className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-xs text-amber-950"
                    >
                      <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0 text-amber-600" />
                      <span>{alert}</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {analysis.medications.map((med, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl border border-[#ebe8df] bg-[#faf9f5] p-4 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-slate-900">{med.name}</span>
                      <span className="rounded-full bg-teal-700/10 px-2.5 py-0.5 text-[11px] font-semibold text-teal-800">
                        {med.timing}
                      </span>
                    </div>
                    <div className="font-mono text-xs text-teal-700 font-medium">{med.dose}</div>
                    <p className="text-xs text-slate-700">{med.purpose}</p>
                    <p className="text-[11px] text-slate-500">
                      <strong>Safety tip:</strong> {med.caution}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Two-Column Bottom Row: Doctor Questions + Red Flags & 7-Day Plan */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {/* Questions for Your Doctor */}
            <div className="rounded-3xl border border-[#e6e3da] bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <MessageCircleQuestion className="h-5 w-5 text-teal-700" />
                  <h2 className="font-serif text-base font-bold text-slate-900">
                    Questions for Your Doctor
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={copyDoctorQuestions}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#e2dfd5] px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-50 no-print"
                >
                  {copiedQuestions ? (
                    <>
                      <Check className="h-3 w-3 text-emerald-600" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" /> Copy
                    </>
                  )}
                </button>
              </div>

              <div className="space-y-2">
                {analysis.doctorQuestions.map((q, idx) => (
                  <label
                    key={idx}
                    className="flex items-start gap-2.5 rounded-xl border border-[#ebe8df] bg-[#faf9f5] p-3 text-xs text-slate-700 cursor-pointer hover:border-teal-600/30"
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(checkedQuestions[idx])}
                      onChange={(e) =>
                        setCheckedQuestions((prev) => ({
                          ...prev,
                          [idx]: e.target.checked
                        }))
                      }
                      className="mt-0.5 h-4 w-4 accent-teal-700"
                    />
                    <span className={checkedQuestions[idx] ? "line-through text-slate-400" : ""}>
                      {q}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {/* 7-Day Care Checklist + Red Flags */}
            <div className="space-y-4">
              <div className="rounded-3xl border border-[#e6e3da] bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ClipboardList className="h-5 w-5 text-teal-700" />
                    <h2 className="font-serif text-base font-bold text-slate-900">
                      7-Day Care Routine
                    </h2>
                  </div>
                  <span className="font-mono text-xs font-semibold text-teal-700">
                    {completedTasksCount}/{analysis.careSchedule.length}
                  </span>
                </div>

                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    style={{ width: `${taskProgressPct}%` }}
                    className="h-full rounded-full bg-teal-600 transition-all duration-500"
                  />
                </div>

                <div className="space-y-2">
                  {analysis.careSchedule.map((task) => {
                    const done = Boolean(checkedTasks[task.id]);
                    return (
                      <label
                        key={task.id}
                        className="flex items-start gap-2.5 rounded-xl border border-[#ebe8df] bg-[#faf9f5] p-3 text-xs cursor-pointer hover:border-teal-600/30"
                      >
                        <input
                          type="checkbox"
                          checked={done}
                          onChange={(e) =>
                            setCheckedTasks((prev) => ({
                              ...prev,
                              [task.id]: e.target.checked
                            }))
                          }
                          className="mt-0.5 h-4 w-4 accent-teal-700"
                        />
                        <div className="flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`font-semibold ${
                                done ? "line-through text-slate-400" : "text-slate-900"
                              }`}
                            >
                              {task.title}
                            </span>
                            <span className="text-[10px] font-mono text-teal-700">
                              {task.slot}
                            </span>
                          </div>
                          <p className="mt-0.5 text-[11px] text-slate-500">{task.detail}</p>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Red Flags Card */}
              <div className="rounded-3xl border border-rose-200 bg-rose-50/70 p-5 space-y-2">
                <div className="flex items-center gap-2 text-sm font-semibold text-rose-900">
                  <ShieldAlert className="h-4 w-4 text-rose-600" />
                  When to Call Your Doctor Promptly
                </div>
                <ul className="space-y-1.5 text-xs text-rose-900/90">
                  {analysis.redFlags.map((flag, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="h-3.5 w-3.5 mt-0.5 shrink-0 text-rose-500" />
                      <span>{flag}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
