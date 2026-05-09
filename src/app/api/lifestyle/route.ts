import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const lifestyleSchema = z.object({
  date: z.string(),
  sleepHours: z.number().optional().nullable(),
  sleepQuality: z.number().int().min(1).max(5).optional().nullable(),
  bedtime: z.string().optional().nullable(),
  wakeTime: z.string().optional().nullable(),
  exerciseType: z.string().optional().nullable(),
  exerciseMins: z.number().int().optional().nullable(),
  exerciseIntensity: z.number().int().min(1).max(5).optional().nullable(),
  waterLiters: z.number().optional().nullable(),
  mealsCount: z.number().int().optional().nullable(),
  dietNotes: z.string().optional().nullable(),
  stressLevel: z.number().int().min(1).max(10).optional().nullable(),
  moodScore: z.number().int().min(1).max(10).optional().nullable(),
  notes: z.string().optional().nullable(),
});

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const from = searchParams.get("from");
  const to = searchParams.get("to");
  const limit = parseInt(searchParams.get("limit") ?? "30");

  const entries = await prisma.lifestyleEntry.findMany({
    where: {
      date: {
        ...(from ? { gte: new Date(from) } : {}),
        ...(to ? { lte: new Date(to) } : {}),
      },
    },
    orderBy: { date: "desc" },
    take: limit,
  });

  return NextResponse.json(entries);
}

export async function POST(request: Request) {
  const body = await request.json();
  const data = lifestyleSchema.parse(body);

  const dateOnly = new Date(data.date);
  dateOnly.setUTCHours(0, 0, 0, 0);

  const entry = await prisma.lifestyleEntry.upsert({
    where: { date: dateOnly },
    update: { ...data, date: dateOnly },
    create: { ...data, date: dateOnly },
  });

  return NextResponse.json(entry, { status: 201 });
}
