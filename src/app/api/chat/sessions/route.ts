import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const sessions = await prisma.chatSession.findMany({
    orderBy: { startedAt: "desc" },
    select: {
      id: true,
      startedAt: true,
      title: true,
      status: true,
      conclusion: true,
      _count: { select: { messages: true } },
    },
  });
  return NextResponse.json(sessions);
}

export async function POST() {
  const session = await prisma.chatSession.create({
    data: { status: "ongoing" },
  });
  return NextResponse.json(session, { status: 201 });
}
