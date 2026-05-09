import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { anthropic, MODEL } from "@/lib/anthropic";
import { TREND_ANALYSIS_SYSTEM_PROMPT, buildTrendAnalysisMessage } from "@/lib/prompts";

export async function POST(request: Request) {
  const { from, to } = await request.json();

  const periodStart = from ? new Date(from) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const periodEnd = to ? new Date(to) : new Date();

  const [vitals, symptoms, medications, lifestyle, reports] = await Promise.all([
    prisma.vital.findMany({
      where: { recordedAt: { gte: periodStart, lte: periodEnd } },
      orderBy: { recordedAt: "asc" },
    }),
    prisma.symptom.findMany({
      where: { recordedAt: { gte: periodStart, lte: periodEnd } },
      orderBy: { recordedAt: "asc" },
    }),
    prisma.medication.findMany({
      where: { isActive: true },
      include: { doses: { where: { takenAt: { gte: periodStart, lte: periodEnd } } } },
    }),
    prisma.lifestyleEntry.findMany({
      where: { date: { gte: periodStart, lte: periodEnd } },
      orderBy: { date: "asc" },
    }),
    prisma.medicalReport.findMany({
      where: { uploadedAt: { gte: periodStart, lte: periodEnd } },
      select: { id: true, reportDate: true, reportType: true, structuredJson: true },
    }),
  ]);

  const vitalStats = vitals.length
    ? {
        weight: computeStats(vitals.map((v) => v.weightKg).filter(Boolean) as number[]),
        systolic: computeStats(vitals.map((v) => v.bpSystolic).filter(Boolean) as number[]),
        diastolic: computeStats(vitals.map((v) => v.bpDiastolic).filter(Boolean) as number[]),
        heartRate: computeStats(vitals.map((v) => v.heartRateBpm).filter(Boolean) as number[]),
        bloodSugar: computeStats(vitals.map((v) => v.bloodSugarMgdl).filter(Boolean) as number[]),
      }
    : {};

  const lifestyleStats =
    lifestyle.length > 0
      ? {
          avgSleepHours: avg(lifestyle.map((l) => l.sleepHours).filter(Boolean) as number[]),
          avgSleepQuality: avg(lifestyle.map((l) => l.sleepQuality).filter(Boolean) as number[]),
          avgStress: avg(lifestyle.map((l) => l.stressLevel).filter(Boolean) as number[]),
          avgMood: avg(lifestyle.map((l) => l.moodScore).filter(Boolean) as number[]),
          totalExerciseMins: lifestyle.reduce((s, l) => s + (l.exerciseMins ?? 0), 0),
          avgWater: avg(lifestyle.map((l) => l.waterLiters).filter(Boolean) as number[]),
        }
      : {};

  const summary = {
    periodStart: periodStart.toISOString().split("T")[0],
    periodEnd: periodEnd.toISOString().split("T")[0],
    vitals: vitals.map((v) => ({
      date: v.recordedAt.toISOString().split("T")[0],
      weightKg: v.weightKg,
      bp: v.bpSystolic ? `${v.bpSystolic}/${v.bpDiastolic}` : null,
      heartRate: v.heartRateBpm,
      bloodSugar: v.bloodSugarMgdl,
      bloodSugarContext: v.bloodSugarContext,
      tempC: v.temperatureC,
    })),
    vitalStats,
    symptoms: symptoms.map((s) => ({
      date: s.recordedAt.toISOString().split("T")[0],
      name: s.name,
      severity: s.severity,
      duration: s.duration,
    })),
    activeMedications: medications.map((m) => ({
      name: m.name,
      dosage: m.dosage,
      frequency: m.frequency,
      doseCount: m.doses.length,
    })),
    lifestyleStats,
    reportHighlights: reports.map((r) => {
      let key: { name: string; value: unknown; status: unknown }[] = [];
      try {
        const parsed = r.structuredJson ? JSON.parse(r.structuredJson) : {};
        key = (parsed.findings ?? [])
          .filter((f: { status: string }) => f.status !== "normal")
          .slice(0, 5);
      } catch {}
      return { date: r.reportDate?.toISOString().split("T")[0], type: r.reportType, key };
    }),
  };

  const stream = anthropic.messages.stream({
    model: MODEL,
    max_tokens: 2048,
    system: [
      {
        type: "text",
        text: TREND_ANALYSIS_SYSTEM_PROMPT,
        cache_control: { type: "ephemeral" },
      },
    ],
    messages: [buildTrendAnalysisMessage(summary)],
  });

  const readable = new ReadableStream({
    async start(controller) {
      let fullText = "";
      try {
        for await (const event of await stream) {
          if (
            event.type === "content_block_delta" &&
            event.delta.type === "text_delta"
          ) {
            const chunk = event.delta.text;
            fullText += chunk;
            controller.enqueue(new TextEncoder().encode(`data: ${JSON.stringify({ text: chunk })}\n\n`));
          }
        }
        let resultJson: Record<string, unknown> = { raw: fullText };
        try {
          const match = fullText.match(/\{[\s\S]*\}/);
          if (match) resultJson = JSON.parse(match[0]);
        } catch {}

        await prisma.aiAnalysis.create({
          data: {
            analysisType: "trend",
            periodStart,
            periodEnd,
            inputSummary: JSON.stringify({ vitalsCount: vitals.length, symptomsCount: symptoms.length }),
            resultJson: JSON.stringify(resultJson),
          },
        });

        controller.enqueue(new TextEncoder().encode(`data: ${JSON.stringify({ done: true })}\n\n`));
      } finally {
        controller.close();
      }
    },
  });

  return new Response(readable, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}

function avg(nums: number[]): number | null {
  if (!nums.length) return null;
  return Math.round((nums.reduce((a, b) => a + b, 0) / nums.length) * 10) / 10;
}

function computeStats(nums: number[]) {
  if (!nums.length) return null;
  return {
    min: Math.min(...nums),
    max: Math.max(...nums),
    avg: avg(nums),
    count: nums.length,
  };
}
