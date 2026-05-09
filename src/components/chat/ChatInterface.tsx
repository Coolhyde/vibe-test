"use client";

import { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { MessageCircle, Send, ArrowLeft, AlertCircle, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { formatDateTime } from "@/lib/utils";

interface Message {
  id: number;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
}

interface Department {
  department: string;
  reason: string;
  urgency: "routine" | "soon" | "urgent";
}

interface Conclusion {
  recommendedDepartments?: Department[];
  possibleCauses?: string[];
  redFlags?: string[];
  selfCareAdvice?: string[];
}

interface ChatInterfaceProps {
  sessionId: number;
  initialMessages: Message[];
  initialConclusion: Record<string, unknown> | null;
  status: string;
}

const urgencyColor: Record<string, string> = {
  urgent: "bg-red-100 border-red-300 text-red-800",
  soon: "bg-yellow-100 border-yellow-300 text-yellow-800",
  routine: "bg-green-100 border-green-300 text-green-800",
};

const urgencyLabel: Record<string, string> = {
  urgent: "緊急", soon: "盡快", routine: "例行"
};

function ConclusionCard({ conclusion }: { conclusion: Conclusion }) {
  return (
    <Card className="border-teal-300 bg-teal-50">
      <CardHeader>
        <CardTitle className="text-teal-800 flex items-center gap-2">
          <CheckCircle2 className="h-5 w-5" /> 問診結論
        </CardTitle>
        <p className="text-xs text-teal-600">以下建議僅供參考，請以醫師診斷為準</p>
      </CardHeader>
      <CardContent className="space-y-4">
        {conclusion.recommendedDepartments && conclusion.recommendedDepartments.length > 0 && (
          <div>
            <p className="text-sm font-semibold text-gray-700 mb-2">建議就醫科別</p>
            <div className="space-y-2">
              {conclusion.recommendedDepartments.map((d, i) => (
                <div key={i} className={`p-3 rounded-lg border ${urgencyColor[d.urgency] ?? "bg-gray-50 border-gray-200"}`}>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-bold text-lg">{d.department}</span>
                    <Badge variant={d.urgency === "urgent" ? "destructive" : d.urgency === "soon" ? "warning" : "success"}>
                      {urgencyLabel[d.urgency] ?? d.urgency}
                    </Badge>
                  </div>
                  <p className="text-sm">{d.reason}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {conclusion.possibleCauses && conclusion.possibleCauses.length > 0 && (
          <div>
            <p className="text-sm font-semibold text-gray-700 mb-2">可能原因</p>
            <ul className="space-y-1">
              {conclusion.possibleCauses.map((c, i) => (
                <li key={i} className="text-sm text-gray-600 flex items-start gap-2">
                  <span className="text-teal-500 mt-0.5">•</span>{c}
                </li>
              ))}
            </ul>
          </div>
        )}

        {conclusion.redFlags && conclusion.redFlags.length > 0 && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3">
            <p className="text-sm font-semibold text-red-700 mb-2 flex items-center gap-1">
              <AlertCircle className="h-4 w-4" /> 緊急警示症狀
            </p>
            <ul className="space-y-1">
              {conclusion.redFlags.map((f, i) => (
                <li key={i} className="text-sm text-red-600 flex items-start gap-2">
                  <span className="mt-0.5">⚠️</span>{f}
                </li>
              ))}
            </ul>
          </div>
        )}

        {conclusion.selfCareAdvice && conclusion.selfCareAdvice.length > 0 && (
          <div>
            <p className="text-sm font-semibold text-gray-700 mb-2">短期自我照護</p>
            <ul className="space-y-1">
              {conclusion.selfCareAdvice.map((a, i) => (
                <li key={i} className="text-sm text-gray-600 flex items-start gap-2">
                  <span className="text-blue-500 mt-0.5">→</span>{a}
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function MessageBubble({ message }: { message: Message }) {
  const isUser = message.role === "user";

  const cleanContent = message.content.replace(/<conclusion>[\s\S]*?<\/conclusion>/g, "").trim();

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div className={`max-w-[80%] ${isUser ? "order-2" : "order-1"}`}>
        {!isUser && (
          <div className="flex items-center gap-2 mb-1 ml-1">
            <MessageCircle className="h-4 w-4 text-teal-500" />
            <span className="text-xs text-gray-500">AI 醫療助理</span>
          </div>
        )}
        <div
          className={`px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
            isUser
              ? "bg-blue-600 text-white rounded-tr-sm"
              : "bg-white border border-gray-200 text-gray-800 rounded-tl-sm shadow-sm"
          }`}
        >
          {cleanContent}
        </div>
        <p className="text-xs text-gray-400 mt-1 px-1">
          {formatDateTime(message.createdAt)}
        </p>
      </div>
    </div>
  );
}

export function ChatInterface({ sessionId, initialMessages, initialConclusion, status }: ChatInterfaceProps) {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [conclusion, setConclusion] = useState<Conclusion | null>(initialConclusion as Conclusion | null);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = async () => {
    if (!input.trim() || loading) return;
    const content = input.trim();
    setInput("");
    setLoading(true);

    const tempUserMsg: Message = {
      id: Date.now(),
      role: "user",
      content,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, tempUserMsg]);

    try {
      const res = await fetch(`/api/chat/sessions/${sessionId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });
      const data = await res.json();

      const assistantMsg: Message = {
        id: data.message.id,
        role: "assistant",
        content: data.message.content,
        createdAt: data.message.createdAt,
      };
      setMessages((prev) => [...prev, assistantMsg]);

      if (data.conclusion) {
        setConclusion(data.conclusion as Conclusion);
      }
    } finally {
      setLoading(false);
      textareaRef.current?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  const SUGGESTIONS = ["我最近頭痛很嚴重", "我有胸悶的感覺", "我肚子痛", "我最近很容易疲倦"];

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)]">
      <div className="flex items-center gap-3 mb-4 flex-shrink-0">
        <Link href="/chat">
          <Button variant="ghost" size="icon"><ArrowLeft className="h-4 w-4" /></Button>
        </Link>
        <h1 className="text-xl font-bold flex items-center gap-2">
          <MessageCircle className="h-5 w-5 text-teal-500" /> AI 問診
        </h1>
        <Badge variant={status === "concluded" ? "success" : "secondary"}>
          {status === "concluded" ? "已完成" : "進行中"}
        </Badge>
      </div>

      <div className="flex-1 overflow-y-auto space-y-4 pb-4 min-h-0">
        {messages.length === 0 && (
          <div className="text-center py-12">
            <MessageCircle className="h-16 w-16 text-teal-200 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-700 mb-2">請描述你的症狀</h2>
            <p className="text-gray-500 text-sm mb-6">AI 會詢問詳細情況，並建議適合的就醫科別</p>
            <div className="flex flex-wrap gap-2 justify-center">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => setInput(s)}
                  className="px-3 py-2 text-sm rounded-full border border-teal-300 text-teal-700 bg-teal-50 hover:bg-teal-100 transition-colors"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg) => (
          <MessageBubble key={msg.id} message={msg} />
        ))}

        {loading && (
          <div className="flex justify-start">
            <div className="bg-white border border-gray-200 rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm">
              <div className="flex gap-1">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
              </div>
            </div>
          </div>
        )}

        {conclusion && (
          <div className="mt-4">
            <ConclusionCard conclusion={conclusion} />
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      <div className="flex-shrink-0 border-t border-gray-200 pt-4 bg-gray-50 rounded-xl p-3">
        <div className="flex gap-3 items-end">
          <Textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="描述你的症狀... (Enter 發送，Shift+Enter 換行)"
            disabled={loading}
            className="flex-1 min-h-[60px] max-h-[120px] resize-none bg-white"
          />
          <Button onClick={send} disabled={loading || !input.trim()} size="icon" className="h-[60px] w-[60px] flex-shrink-0">
            <Send className="h-5 w-5" />
          </Button>
        </div>
        <p className="text-xs text-gray-400 mt-2 text-center">
          ⚠️ 本功能僅供參考，如有緊急狀況請立即就醫
        </p>
      </div>
    </div>
  );
}
