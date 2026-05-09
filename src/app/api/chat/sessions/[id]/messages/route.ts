import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { anthropic, MODEL } from "@/lib/anthropic";
import { CONSULTATION_SYSTEM_PROMPT } from "@/lib/prompts";
import { z } from "zod";

const messageSchema = z.object({ content: z.string().min(1) });

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const sessionId = parseInt(id);

  const body = await request.json();
  const { content } = messageSchema.parse(body);

  const session = await prisma.chatSession.findUnique({
    where: { id: sessionId },
    include: { messages: { orderBy: { createdAt: "asc" } } },
  });
  if (!session) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await prisma.chatMessage.create({
    data: { sessionId, role: "user", content },
  });

  const history = [
    ...session.messages
      .filter((m) => m.content.trim() !== "")
      .map((m) => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      })),
    { role: "user" as const, content },
  ];

  const response = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 1024,
    system: [
      {
        type: "text",
        text: CONSULTATION_SYSTEM_PROMPT,
        cache_control: { type: "ephemeral" },
      },
    ],
    messages: history,
  });

  const assistantContent = response.content.find((b) => b.type === "text")?.text ?? "";
  if (!assistantContent.trim()) {
    return NextResponse.json({ error: "Empty response from AI" }, { status: 502 });
  }

  const assistantMessage = await prisma.chatMessage.create({
    data: { sessionId, role: "assistant", content: assistantContent },
  });

  if (!session.title && session.messages.length === 0) {
    const titlePreview = content.slice(0, 40);
    await prisma.chatSession.update({
      where: { id: sessionId },
      data: { title: titlePreview },
    });
  }

  let conclusion: Record<string, unknown> | null = null;
  const conclusionMatch = assistantContent.match(/<conclusion>([\s\S]*?)<\/conclusion>/);
  if (conclusionMatch) {
    try {
      conclusion = JSON.parse(conclusionMatch[1].trim());
      await prisma.chatSession.update({
        where: { id: sessionId },
        data: { conclusion: conclusionMatch[1].trim(), status: "concluded" },
      });
    } catch {}
  }

  return NextResponse.json({ message: assistantMessage, conclusion });
}
