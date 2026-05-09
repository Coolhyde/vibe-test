import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { ChatInterface } from "@/components/chat/ChatInterface";

export const dynamic = "force-dynamic";

export default async function ChatSessionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await prisma.chatSession.findUnique({
    where: { id: parseInt(id) },
    include: { messages: { orderBy: { createdAt: "asc" } } },
  });
  if (!session) notFound();

  let conclusion: Record<string, unknown> | null = null;
  try {
    if (session.conclusion) conclusion = JSON.parse(session.conclusion);
  } catch {}

  return (
    <ChatInterface
      sessionId={session.id}
      initialMessages={session.messages.map((m) => ({
        id: m.id,
        role: m.role as "user" | "assistant",
        content: m.content,
        createdAt: m.createdAt.toISOString(),
      }))}
      initialConclusion={conclusion}
      status={session.status}
    />
  );
}
