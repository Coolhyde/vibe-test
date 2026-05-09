import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const medicationSchema = z.object({
  name: z.string().min(1),
  dosage: z.string().min(1),
  frequency: z.string().min(1),
  route: z.string().optional().nullable(),
  prescribedFor: z.string().optional().nullable(),
  startDate: z.string(),
  endDate: z.string().optional().nullable(),
  isActive: z.boolean().optional(),
  notes: z.string().optional().nullable(),
});

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const activeOnly = searchParams.get("active") === "true";

  const medications = await prisma.medication.findMany({
    where: activeOnly ? { isActive: true } : undefined,
    include: { doses: { orderBy: { takenAt: "desc" }, take: 10 } },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(medications);
}

export async function POST(request: Request) {
  const body = await request.json();
  const data = medicationSchema.parse(body);

  const medication = await prisma.medication.create({
    data: {
      ...data,
      startDate: new Date(data.startDate),
      endDate: data.endDate ? new Date(data.endDate) : null,
    },
  });

  return NextResponse.json(medication, { status: 201 });
}
