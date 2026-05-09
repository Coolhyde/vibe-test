import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const symptomSchema = z.object({
  recordedAt: z.string().optional(),
  name: z.string().min(1),
  severity: z.number().int().min(1).max(10),
  location: z.string().optional().nullable(),
  duration: z.string().optional().nullable(),
  character: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
});

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const from = searchParams.get("from");
  const to = searchParams.get("to");
  const limit = parseInt(searchParams.get("limit") ?? "50");

  const symptoms = await prisma.symptom.findMany({
    where: {
      recordedAt: {
        ...(from ? { gte: new Date(from) } : {}),
        ...(to ? { lte: new Date(to) } : {}),
      },
    },
    orderBy: { recordedAt: "desc" },
    take: limit,
  });

  return NextResponse.json(symptoms);
}

export async function POST(request: Request) {
  const body = await request.json();
  const data = symptomSchema.parse(body);

  const symptom = await prisma.symptom.create({
    data: {
      ...data,
      recordedAt: data.recordedAt ? new Date(data.recordedAt) : undefined,
    },
  });

  return NextResponse.json(symptom, { status: 201 });
}
