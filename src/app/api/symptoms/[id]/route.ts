import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const symptom = await prisma.symptom.findUnique({ where: { id: parseInt(id) } });
  if (!symptom) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(symptom);
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await prisma.symptom.delete({ where: { id: parseInt(id) } });
  return NextResponse.json({ ok: true });
}
