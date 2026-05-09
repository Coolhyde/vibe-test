import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { anthropic, MODEL } from "@/lib/anthropic";
import { PERIODIC_ASSESSMENT_SYSTEM_PROMPT, buildPeriodicAssessmentMessage } from "@/lib/prompts";

export async function POST(request: Request) {
  const { from, to } = await request.json();

  const periodEnd = to ? new Date(to) : new Date();
  const periodStart = from ? new Date(from) : new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);

  const [vitals, symptoms, medications, lifestyle, reports, pastAnalyses] = await Promise.all([
    prisma.vital.findMany({
      where: { recordedAt: { gte: periodStart, lte: periodEnd } },
      orderBy: { recordedAt: "asc" },
    }),
    prisma.symptom.findMany({
      where: { recordedAt: { gte: periodStart, lte: periodEnd } },
    }),
    prisma.medication.findMany({ include: { doses: true } }),
    prisma.lifestyleEntry.findMany({
      where: { date: { gte: periodStart, lte: periodEnd } },
      orderBy: { date: "asc" },
    }),
    prisma.medicalReport.findMany({
      where: { uploadedAt: { gte: periodStart, lte: periodEnd } },
      select: { reportDate: true, reportType: true, structuredJson: true },
    }),
    prisma.aiAnalysis.findMany({
      where: { createdAt: { gte: periodStart } },
      orderBy: { createdAt: "desc" },
      take: 5,
      select: { createdAt: true, analysisType: true, resultJson: true },
    }),
  ]);

  const data = {
    periodStart: periodStart.toISOString().split("T")[0],
    periodEnd: periodEnd.toISOString().split("T")[0],
    vitalSummary: {
      count: vitals.length,
      weight: vitals.filter((v) => v.weightKg).map((v) => ({ date: v.recordedAt, v: v.weightKg })),
      bp: vitals.filter((v) => v.bpSystolic).map((v) => ({ date: v.recordedAt, sys: v.bpSystolic, dia: v.bpDiastolic })),
    },
    symptomSummary: symptoms.map((s) => ({ name: s.name, severity: s.severity, date: s.recordedAt })),
    medicationList: medications.map((m) => ({
      name: m.name, dosage: m.dosage, isActive: m.isActive,
      dosesTaken: m.doses.filter((d) => d.taken && d.takenAt >= periodStart).length,
    })),
    lifestyleAvg: {
      sleep: avg(lifestyle.map((l) => l.sleepHours).filter(Boolean) as number[]),
      stress: avg(lifestyle.map((l) => l.stressLevel).filter(Boolean) as number[]),
      exercise: lifestyle.reduce((s, l) => s + (l.exerciseMins ?? 0), 0),
    },
    medicalReports: reports.map((r) => ({ type: r.reportType, date: r.reportDate })),
    pastAnalysesSummary: pastAnalyses.map((a) => ({
      date: a.createdAt, type: a.analysisType,
      summary: (() => {
        try { return JSON.parse(a.resultJson).summary ?? ""; } catch { return ""; }
      })(),
    })),
  };

  const response = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 3000,
    system: [
      {
        type: "text",
        text: PERIODIC_ASSESSMENT_SYSTEM_PROMPT,
        cache_control: { type: "ephemeral" },
      },
    ],
    messages: [buildPeriodicAssessmentMessage(data)],
  });

  const rawText = response.content.find((b) => b.type === "text")?.text ?? "{}";
  let resultJson: Record<string, unknown> = {};
  try {
    const match = rawText.match(/\{[\s\S]*\}/);
    if (match) resultJson = JSON.parse(match[0]);
  } catch {
    resultJson = { raw: rawText };
  }

  const saved = await prisma.aiAnalysis.create({
    data: {
      analysisType: "periodic",
      periodStart,
      periodEnd,
      inputSummary: JSON.stringify({ vitalCount: vitals.length }),
      resultJson: JSON.stringify(resultJson),
      tokenCount: response.usage.input_tokens + response.usage.output_tokens,
    },
  });

  return NextResponse.json({ analysis: saved, result: resultJson });
}

function avg(nums: number[]): number | null {
  if (!nums.length) return null;
  return Math.round((nums.reduce((a, b) => a + b, 0) / nums.length) * 10) / 10;
}
