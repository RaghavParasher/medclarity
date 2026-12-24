"use client";

import React from "react";
import { ArrowRight, CheckCircle2, Info } from "lucide-react";
import type { BiomarkerReading, ReadingLevel } from "@/lib/types";

interface BiomarkerGaugeCardProps {
  marker: BiomarkerReading;
  readingLevel: ReadingLevel;
}

export function BiomarkerGaugeCard({
  marker,
  readingLevel
}: BiomarkerGaugeCardProps) {
  const span = Math.max(1, marker.scaleMax - marker.scaleMin);
  const clampPct = (v: number) =>
    Math.min(97, Math.max(3, ((v - marker.scaleMin) / span) * 100));

  const optimalStartPct = clampPct(marker.refMin);
  const optimalEndPct = clampPct(marker.refMax);
  const optimalWidthPct = Math.max(8, optimalEndPct - optimalStartPct);
  const pinPct = clampPct(marker.value);

  const rangeLabel =
    marker.refMin === 0
      ? `< ${marker.refMax} ${marker.unit}`
      : `${marker.refMin}–${marker.refMax} ${marker.unit}`;

  const badgeStyles =
    marker.status === "optimal"
      ? "border-emerald-200 bg-emerald-50 text-emerald-800"
      : marker.status === "borderline"
      ? "border-amber-200 bg-amber-50 text-amber-800"
      : marker.status === "low"
      ? "border-sky-200 bg-sky-50 text-sky-800"
      : "border-rose-200 bg-rose-50 text-rose-800";

  const pinColor =
    marker.status === "optimal"
      ? "bg-emerald-600 ring-emerald-200"
      : marker.status === "borderline"
      ? "bg-amber-500 ring-amber-200"
      : marker.status === "low"
      ? "bg-sky-600 ring-sky-200"
      : "bg-rose-600 ring-rose-200";

  return (
    <div className="group rounded-2xl border border-[#e6e3da] bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04),0_12px_28px_-14px_rgba(15,23,42,0.08)] transition-all duration-200 hover:-translate-y-0.5 hover:border-teal-600/35 hover:shadow-[0_6px_24px_-10px_rgba(13,115,119,0.16)]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">{marker.name}</h3>
          <div className="mt-0.5 text-[11px] text-slate-500">
            Target range: <span className="font-medium text-slate-700">{rangeLabel}</span>
          </div>
        </div>
        <span
          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize ${badgeStyles}`}
        >
          {marker.status}
        </span>
      </div>

      {/* Large Tabular Reading */}
      <div className="mt-3 flex items-baseline gap-1.5">
        <span className="font-mono text-2xl font-bold tracking-tight text-slate-900">
          {marker.value}
        </span>
        <span className="text-xs font-medium text-slate-500">{marker.unit}</span>
      </div>

      {/* Visual Reference Range Spectrum */}
      <div className="mt-4">
        <div className="relative h-2.5 w-full rounded-full bg-slate-100 overflow-visible">
          {/* Optimal Green Band */}
          <div
            style={{
              left: `${optimalStartPct}%`,
              width: `${optimalWidthPct}%`
            }}
            className="absolute inset-y-0 rounded-full bg-emerald-200/90 border border-emerald-300/80 transition-all duration-300"
          />
          {/* Patient Marker Pin */}
          <div
            style={{ left: `${pinPct}%` }}
            className={`absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow ring-4 transition-all duration-500 ${pinColor}`}
          />
        </div>
        <div className="mt-1.5 flex justify-between font-mono text-[10px] text-slate-400">
          <span>{marker.scaleMin}</span>
          <span className="text-emerald-700 font-medium">Healthy Zone ({rangeLabel})</span>
          <span>{marker.scaleMax}</span>
        </div>
      </div>

      {/* Explanation */}
      <p className="mt-3 text-xs leading-relaxed text-slate-700">
        {readingLevel === "plain" ? marker.plainExplanation : marker.detailedNote}
      </p>

      {/* Actionable Next Step */}
      <div className="mt-3 flex items-start gap-2 rounded-xl bg-[#f7f6f2] px-3 py-2 text-[11px] text-slate-700">
        {marker.status === "optimal" ? (
          <CheckCircle2 className="h-3.5 w-3.5 mt-0.5 shrink-0 text-emerald-600" />
        ) : (
          <ArrowRight className="h-3.5 w-3.5 mt-0.5 shrink-0 text-teal-700" />
        )}
        <span>{marker.nextStep}</span>
      </div>

      {readingLevel === "detailed" && (
        <div className="mt-2 flex items-start gap-1.5 text-[11px] text-slate-500">
          <Info className="h-3.5 w-3.5 mt-0.5 shrink-0 text-slate-400" />
          <span>{marker.plainExplanation}</span>
        </div>
      )}
    </div>
  );
}
