import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatRelative } from "@/lib/utils";
import { MessageCircle, Plus, Clock } from "lucide-react";
import { NewChatButton } from "@/components/chat/NewChatButton";

export const dynamic = "force-dynamic";

export default async function ChatPage() {
  const sessions = await prisma.chatSession.findMany({
    orderBy: { startedAt: "desc" },
    include: { _count: { select: { messages: true } } },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <MessageCircle className="h-6 w-6 text-teal-500" /> AI 問診
          </h1>
          <p className="text-gray-500 mt-1">描述症狀，AI 建議適合就醫科別</p>
        </div>
        <NewChatButton />
      </div>

      <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 text-sm text-yellow-800">
        ⚠️ 本功能提供的建議僅供參考，不構成醫療診斷。請勿替代專業醫療諮詢。如有緊急狀況，請立即就醫或撥打急救電話。
      </div>

      {sessions.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <MessageCircle className="h-12 w-12 text-gray-200 mx-auto mb-3" />
            <p className="text-gray-400 mb-3">尚無問診記錄</p>
            <NewChatButton />
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {sessions.map((s) => {
            let conclusion: Record<string, unknown> | null = null;
            try {
              if (s.conclusion) conclusion = JSON.parse(s.conclusion);
            } catch {}

            const departments = (conclusion?.recommendedDepartments as {department: string; urgency: string}[]) ?? [];

            return (
              <Link key={s.id} href={`/chat/${s.id}`}>
                <div className="p-4 rounded-xl border border-gray-200 bg-white hover:shadow-md hover:border-teal-300 transition-all cursor-pointer">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900 truncate">
                        {s.title ?? "問診對話"}
                      </p>
                      <div className="flex items-center gap-3 mt-1">
                        <span className="text-xs text-gray-400 flex items-center gap-1">
                          <Clock className="h-3 w-3" />{formatRelative(s.startedAt)}
                        </span>
                        <span className="text-xs text-gray-400">{s._count.messages} 則訊息</span>
                      </div>
                      {departments.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {departments.map((d, i) => (
                            <Badge
                              key={i}
                              variant={d.urgency === "urgent" ? "destructive" : d.urgency === "soon" ? "warning" : "success"}
                              className="text-xs"
                            >
                              {d.department}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>
                    <Badge variant={s.status === "concluded" ? "success" : "secondary"}>
                      {s.status === "concluded" ? "已完成" : "進行中"}
                    </Badge>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
