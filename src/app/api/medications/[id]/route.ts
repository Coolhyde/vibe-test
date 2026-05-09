import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const updateSchema = z.object({
  isActive: z.boolean().optional(),
  notes: z.string().optional().nullable(),
  endDate: z.string().optional().nullable(),
});

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const med = await prisma.medication.findUnique({
    where: { id: parseInt(id) },
    include: { doses: { orderBy: { takenAt: "desc" } } },
  });
  if (!med) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(med);
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await request.json();
  const data = updateSchema.parse(body);

  const med = await prisma.medication.update({
    where: { id: parseInt(id) },
    data: {
      ...data,
      endDate: data.endDate ? new Date(data.endDate) : undefined,
    },
  });

  return NextResponse.json(med);
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await prisma.medication.delete({ where: { id: parseInt(id) } });
  return NextResponse.json({ ok: true });
}
