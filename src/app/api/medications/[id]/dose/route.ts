import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const doseSchema = z.object({
  takenAt: z.string().optional(),
  taken: z.boolean().optional(),
  notes: z.string().optional().nullable(),
});

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await request.json();
  const data = doseSchema.parse(body);

  const dose = await prisma.medicationDose.create({
    data: {
      medicationId: parseInt(id),
      takenAt: data.takenAt ? new Date(data.takenAt) : undefined,
      taken: data.taken ?? true,
      notes: data.notes,
    },
  });

  return NextResponse.json(dose, { status: 201 });
}
