import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const vitalSchema = z.object({
  recordedAt: z.string().optional(),
  weightKg: z.number().optional().nullable(),
  bpSystolic: z.number().int().optional().nullable(),
  bpDiastolic: z.number().int().optional().nullable(),
  bloodSugarMgdl: z.number().optional().nullable(),
  bloodSugarContext: z.string().optional().nullable(),
  heartRateBpm: z.number().int().optional().nullable(),
  temperatureC: z.number().optional().nullable(),
  oxygenSatPct: z.number().int().optional().nullable(),
  notes: z.string().optional().nullable(),
});

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const from = searchParams.get("from");
  const to = searchParams.get("to");
  const limit = parseInt(searchParams.get("limit") ?? "50");

  const vitals = await prisma.vital.findMany({
    where: {
      recordedAt: {
        ...(from ? { gte: new Date(from) } : {}),
        ...(to ? { lte: new Date(to) } : {}),
      },
    },
    orderBy: { recordedAt: "desc" },
    take: limit,
  });

  return NextResponse.json(vitals);
}

export async function POST(request: Request) {
  const body = await request.json();
  const data = vitalSchema.parse(body);

  const vital = await prisma.vital.create({
    data: {
      ...data,
      recordedAt: data.recordedAt ? new Date(data.recordedAt) : undefined,
    },
  });

  return NextResponse.json(vital, { status: 201 });
}
