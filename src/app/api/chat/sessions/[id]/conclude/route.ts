import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PUT(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await prisma.chatSession.update({
    where: { id: parseInt(id) },
    data: { status: "concluded" },
  });
  return NextResponse.json(session);
}
