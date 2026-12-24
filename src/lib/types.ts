import { z } from "zod";

export const ReadingLevelSchema = z.enum(["plain", "detailed"]);
export type ReadingLevel = z.infer<typeof ReadingLevelSchema>;

export const BiomarkerStatusSchema = z.enum(["low", "optimal", "borderline", "high"]);
export type BiomarkerStatus = z.infer<typeof BiomarkerStatusSchema>;

export const BiomarkerReadingSchema = z.object({
  id: z.string(),
  name: z.string(),
  value: z.number(),
  unit: z.string(),
  refMin: z.number(),
  refMax: z.number(),
  scaleMin: z.number(),
  scaleMax: z.number(),
  status: BiomarkerStatusSchema,
  plainExplanation: z.string(),
  detailedNote: z.string(),
  nextStep: z.string()
});

export type BiomarkerReading = z.infer<typeof BiomarkerReadingSchema>;

export const MedicationItemSchema = z.object({
  name: z.string(),
  dose: z.string(),
  timing: z.enum(["Morning", "Afternoon", "Evening", "With Food", "As Needed"]),
  purpose: z.string(),
  caution: z.string()
});

export type MedicationItem = z.infer<typeof MedicationItemSchema>;

export const CareTaskSchema = z.object({
  id: z.string(),
  dayRange: z.string(),
  slot: z.enum(["Morning", "Afternoon", "Evening"]),
  title: z.string(),
  detail: z.string()
});

export type CareTask = z.infer<typeof CareTaskSchema>;

export const ClinicalAnalysisSchema = z.object({
  reportTitle: z.string(),
  overallTone: z.enum(["reassuring", "attention", "urgent"]),
  headlineSummary: z.string(),
  clarityScore: z.number().int().min(0).max(100),
  biomarkers: z.array(BiomarkerReadingSchema),
  medications: z.array(MedicationItemSchema),
  interactionAlerts: z.array(z.string()),
  redFlags: z.array(z.string()),
  doctorQuestions: z.array(z.string()).min(2),
  careSchedule: z.array(CareTaskSchema).min(2)
});

export type ClinicalAnalysisOutput = z.infer<typeof ClinicalAnalysisSchema>;

export interface SampleReport {
  id: string;
  label: string;
  category: string;
  subtitle: string;
  rawText: string;
}
