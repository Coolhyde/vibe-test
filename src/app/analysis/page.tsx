"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BarChart3, Loader2, TrendingUp, TrendingDown, Minus, AlertCircle, CheckCircle2 } from "lucide-react";

interface TrendResult {
  summary?: string;
  trends?: { metric: string; direction: string; detail: string; significance: string }[];
  positives?: string[];
  concerns?: { topic: string; detail: string; urgency: string; suggestion: string }[];
  correlations?: { factorA: string; factorB: string; observation: string }[];
  recommendations?: { category: string; action: string; priority: string }[];
  nextCheckPoints?: string[];
}

interface AssessResult {
  overallHealthScore?: { score: number; trend: string; comment: string };
  dimensionScores?: Record<string, { score: number; notes: string }>;
  periodHighlights?: { achievements: string[]; challenges: string[] };
  medicalAttentionItems?: { item: string; urgency: string; reason: string }[];
  goalsForNextPeriod?: { goal: string; category: string; metric: string; targetValue: string }[];
  narrativeSummary?: string;
}

const directionIcon = (d: string) => {
  if (d === "improving") return <TrendingUp className="h-4 w-4 text-green-500" />;
  if (d === "worsening") return <TrendingDown className="h-4 w-4 text-red-500" />;
  return <Minus className="h-4 w-4 text-gray-400" />;
};

const urgencyVariant = (u: string): "destructive" | "warning" | "secondary" => {
  if (u === "urgent") return "destructive";
  if (u === "consult_doctor" || u === "monitor") return "warning";
  return "secondary";
};

const urgencyLabel: Record<string, string> = {
  routine: "例行", monitor: "持續觀察", consult_doctor: "建議就醫", urgent: "緊急就醫"
};

export default function AnalysisPage() {
  const today = new Date().toISOString().split("T")[0];
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];

  const [from, setFrom] = useState(thirtyDaysAgo);
  const [to, setTo] = useState(today);
  const [streaming, setStreaming] = useState(false);
  const [streamText, setStreamText] = useState("");
  const [trendResult, setTrendResult] = useState<TrendResult | null>(null);
  const [assessLoading, setAssessLoading] = useState(false);
  const [assessResult, setAssessResult] = useState<AssessResult | null>(null);

  const runTrendAnalysis = async () => {
    setStreaming(true);
    setStreamText("");
    setTrendResult(null);
    let buffer = "";

    try {
      const res = await fetch("/api/ai/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ from, to }),
      });

      const reader = res.body!.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value);
        const lines = chunk.split("\n");
        for (const line of lines) {
          if (line.startsWith("data: ")) {
            try {
              const data = JSON.parse(line.slice(6));
              if (data.text) {
                buffer += data.text;
                setStreamText(buffer);
              }
              if (data.done) {
                const match = buffer.match(/\{[\s\S]*\}/);
                if (match) {
                  try { setTrendResult(JSON.parse(match[0])); } catch {}
                }
              }
            } catch {}
          }
        }
      }
    } finally {
      setStreaming(false);
    }
  };

  const runAssessment = async () => {
    setAssessLoading(true);
    setAssessResult(null);
    try {
      const res = await fetch("/api/ai/assess", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ from, to }),
      });
      const data = await res.json();
      setAssessResult(data.result);
    } finally {
      setAssessLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <BarChart3 className="h-6 w-6 text-blue-500" /> AI 健康分析
        </h1>
        <p className="text-gray-500 mt-1">讓 AI 分析你的健康趨勢，提供個人化建議</p>
      </div>

      <Card>
        <CardHeader><CardTitle>分析期間</CardTitle></CardHeader>
        <CardContent>
          <div className="flex items-end gap-4 flex-wrap">
            <div>
              <Label htmlFor="from">開始日期</Label>
              <Input id="from" type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="mt-1 w-40" />
            </div>
            <div>
              <Label htmlFor="to">結束日期</Label>
              <Input id="to" type="date" value={to} onChange={(e) => setTo(e.target.value)} className="mt-1 w-40" />
            </div>
            <div className="flex gap-3">
              <Button onClick={runTrendAnalysis} disabled={streaming || assessLoading}>
                {streaming ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />分析中...</> : "趨勢分析"}
              </Button>
              <Button variant="secondary" onClick={runAssessment} disabled={streaming || assessLoading}>
                {assessLoading ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />評估中...</> : "定期評估"}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {(streaming || streamText) && !trendResult && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {streaming && <Loader2 className="h-4 w-4 animate-spin text-blue-500" />}
              AI 分析進行中...
            </CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="text-sm text-gray-600 whitespace-pre-wrap bg-gray-50 p-4 rounded-lg max-h-64 overflow-y-auto">
              {streamText}
            </pre>
          </CardContent>
        </Card>
      )}

      {trendResult && (
        <div className="space-y-4">
          <Card className="border-blue-200 bg-blue-50">
            <CardContent className="pt-4">
              <p className="text-gray-800 leading-relaxed">{trendResult.summary}</p>
            </CardContent>
          </Card>

          {trendResult.concerns && trendResult.concerns.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-red-700">
                  <AlertCircle className="h-5 w-5" /> 需要關注的事項
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {trendResult.concerns.map((c, i) => (
                  <div key={i} className="p-3 rounded-lg border border-red-100 bg-red-50">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold text-gray-900">{c.topic}</span>
                      <Badge variant={urgencyVariant(c.urgency)}>
                        {urgencyLabel[c.urgency] ?? c.urgency}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-700">{c.detail}</p>
                    {c.suggestion && (
                      <p className="text-sm text-blue-700 mt-1">💡 {c.suggestion}</p>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {trendResult.trends && trendResult.trends.length > 0 && (
            <Card>
              <CardHeader><CardTitle>趨勢分析</CardTitle></CardHeader>
              <CardContent className="space-y-2">
                {trendResult.trends.map((t, i) => (
                  <div key={i} className="flex items-start gap-3 p-3 rounded-lg bg-gray-50">
                    {directionIcon(t.direction)}
                    <div>
                      <span className="font-medium">{t.metric}</span>
                      <p className="text-sm text-gray-600">{t.detail}</p>
                    </div>
                    <Badge variant={t.significance === "high" ? "destructive" : t.significance === "medium" ? "warning" : "secondary"} className="ml-auto flex-shrink-0">
                      {t.significance === "high" ? "重要" : t.significance === "medium" ? "中等" : "低"}
                    </Badge>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {trendResult.positives && trendResult.positives.length > 0 && (
              <Card>
                <CardHeader><CardTitle className="text-green-700 flex items-center gap-2"><CheckCircle2 className="h-5 w-5" />做得好</CardTitle></CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {trendResult.positives.map((p, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm">
                        <span className="text-green-500 mt-0.5">✓</span>
                        {p}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}

            {trendResult.recommendations && trendResult.recommendations.length > 0 && (
              <Card>
                <CardHeader><CardTitle>改善建議</CardTitle></CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {trendResult.recommendations.map((r, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm">
                        <Badge variant={r.priority === "high" ? "destructive" : r.priority === "medium" ? "warning" : "secondary"} className="text-xs flex-shrink-0">
                          {r.priority === "high" ? "優先" : r.priority === "medium" ? "中" : "低"}
                        </Badge>
                        {r.action}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}
          </div>

          {trendResult.nextCheckPoints && trendResult.nextCheckPoints.length > 0 && (
            <Card>
              <CardHeader><CardTitle>接下來需要關注</CardTitle></CardHeader>
              <CardContent>
                <ul className="flex flex-wrap gap-2">
                  {trendResult.nextCheckPoints.map((p, i) => (
                    <li key={i}>
                      <Badge variant="outline">{p}</Badge>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {assessResult && (
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-gray-900 border-t pt-4">定期評估結果</h2>

          {assessResult.overallHealthScore && (
            <Card className={`border-2 ${assessResult.overallHealthScore.score >= 7 ? "border-green-300" : assessResult.overallHealthScore.score >= 5 ? "border-yellow-300" : "border-red-300"}`}>
              <CardContent className="pt-4">
                <div className="flex items-center gap-4">
                  <div className="text-center">
                    <p className="text-5xl font-bold text-gray-900">{assessResult.overallHealthScore.score}</p>
                    <p className="text-sm text-gray-500">/ 10</p>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-800">整體健康評分</p>
                    <div className="flex items-center gap-2 mt-1">
                      {directionIcon(assessResult.overallHealthScore.trend)}
                      <span className="text-sm text-gray-600">{assessResult.overallHealthScore.comment}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {assessResult.dimensionScores && (
            <Card>
              <CardHeader><CardTitle>各面向評分</CardTitle></CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {Object.entries(assessResult.dimensionScores).map(([key, val]) => {
                    const labels: Record<string, string> = {
                      cardiovascular: "心血管", metabolic: "代謝", sleep: "睡眠",
                      activity: "活動", stress: "壓力管理"
                    };
                    return (
                      <div key={key} className="p-3 rounded-lg bg-gray-50 text-center">
                        <p className="text-xs text-gray-500 mb-1">{labels[key] ?? key}</p>
                        <p className="text-2xl font-bold">{val.score}</p>
                        <p className="text-xs text-gray-500 mt-1 line-clamp-2">{val.notes}</p>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          )}

          {assessResult.narrativeSummary && (
            <Card>
              <CardHeader><CardTitle>健康敘述摘要</CardTitle></CardHeader>
              <CardContent>
                <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-line">
                  {assessResult.narrativeSummary}
                </p>
              </CardContent>
            </Card>
          )}

          {assessResult.goalsForNextPeriod && assessResult.goalsForNextPeriod.length > 0 && (
            <Card>
              <CardHeader><CardTitle>下階段目標</CardTitle></CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {assessResult.goalsForNextPeriod.map((g, i) => (
                    <div key={i} className="flex items-start gap-3 p-3 rounded-lg border border-gray-200">
                      <Badge variant="secondary">{g.category}</Badge>
                      <div>
                        <p className="font-medium text-sm">{g.goal}</p>
                        {g.targetValue && <p className="text-xs text-gray-500 mt-0.5">目標：{g.targetValue}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
