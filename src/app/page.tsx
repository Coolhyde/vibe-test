import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDateTime, formatRelative, severityColor, severityLabel } from "@/lib/utils";
import {
  Activity,
  Heart,
  Pill,
  Leaf,
  FileText,
  BarChart3,
  MessageCircle,
  TrendingUp,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const [latestVital, recentSymptoms, activeMeds, recentLifestyle, latestAnalysis, recentReports] =
    await Promise.all([
      prisma.vital.findFirst({ orderBy: { recordedAt: "desc" } }),
      prisma.symptom.findMany({
        where: { recordedAt: { gte: sevenDaysAgo } },
        orderBy: { recordedAt: "desc" },
        take: 5,
      }),
      prisma.medication.findMany({ where: { isActive: true }, take: 5 }),
      prisma.lifestyleEntry.findFirst({ orderBy: { date: "desc" } }),
      prisma.aiAnalysis.findFirst({ orderBy: { createdAt: "desc" } }),
      prisma.medicalReport.findMany({ orderBy: { uploadedAt: "desc" }, take: 3 }),
    ]);

  const quickLinks = [
    { href: "/vitals/new", label: "記錄生理指標", icon: Activity, color: "bg-blue-500" },
    { href: "/symptoms/new", label: "記錄症狀", icon: Heart, color: "bg-red-500" },
    { href: "/lifestyle/new", label: "記錄生活習慣", icon: Leaf, color: "bg-green-500" },
    { href: "/medications/new", label: "新增藥物", icon: Pill, color: "bg-purple-500" },
    { href: "/reports/upload", label: "上傳醫療報告", icon: FileText, color: "bg-orange-500" },
    { href: "/chat/new", label: "開始 AI 問診", icon: MessageCircle, color: "bg-teal-500" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">健康總覽</h1>
        <p className="mt-1 text-gray-500">追蹤你的身體狀況，保持健康</p>
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-lg font-semibold text-gray-700 mb-3">快速記錄</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {quickLinks.map((link) => {
            const Icon = link.icon;
            return (
              <Link key={link.href} href={link.href}>
                <div className="flex flex-col items-center gap-2 p-4 rounded-xl bg-white border border-gray-200 hover:shadow-md transition-shadow cursor-pointer">
                  <div className={`${link.color} p-2 rounded-lg`}>
                    <Icon className="h-5 w-5 text-white" />
                  </div>
                  <span className="text-xs font-medium text-gray-700 text-center leading-tight">
                    {link.label}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-500 flex items-center gap-2">
              <Activity className="h-4 w-4 text-blue-500" /> 最新生理指標
            </CardTitle>
          </CardHeader>
          <CardContent>
            {latestVital ? (
              <div className="space-y-1">
                {latestVital.weightKg && (
                  <p className="text-lg font-bold">{latestVital.weightKg} kg</p>
                )}
                {latestVital.bpSystolic && (
                  <p className="text-sm text-gray-600">
                    血壓 {latestVital.bpSystolic}/{latestVital.bpDiastolic} mmHg
                  </p>
                )}
                {latestVital.heartRateBpm && (
                  <p className="text-sm text-gray-600">心跳 {latestVital.heartRateBpm} bpm</p>
                )}
                <p className="text-xs text-gray-400">{formatRelative(latestVital.recordedAt)}</p>
              </div>
            ) : (
              <p className="text-sm text-gray-400">尚無記錄</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-500 flex items-center gap-2">
              <Heart className="h-4 w-4 text-red-500" /> 近7天症狀
            </CardTitle>
          </CardHeader>
          <CardContent>
            {recentSymptoms.length > 0 ? (
              <div className="space-y-1">
                <p className="text-2xl font-bold">{recentSymptoms.length}</p>
                <p className="text-sm text-gray-600">筆症狀記錄</p>
                {recentSymptoms[0] && (
                  <p className={`text-xs ${severityColor(recentSymptoms[0].severity)}`}>
                    最新：{recentSymptoms[0].name}（{severityLabel(recentSymptoms[0].severity)}）
                  </p>
                )}
              </div>
            ) : (
              <p className="text-sm text-gray-400">近期無症狀記錄</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-500 flex items-center gap-2">
              <Pill className="h-4 w-4 text-purple-500" /> 服藥中
            </CardTitle>
          </CardHeader>
          <CardContent>
            {activeMeds.length > 0 ? (
              <div className="space-y-1">
                <p className="text-2xl font-bold">{activeMeds.length}</p>
                <p className="text-sm text-gray-600">種藥物</p>
                <div className="flex flex-wrap gap-1 mt-1">
                  {activeMeds.slice(0, 2).map((m) => (
                    <Badge key={m.id} variant="secondary" className="text-xs">
                      {m.name}
                    </Badge>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-sm text-gray-400">無服藥記錄</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-500 flex items-center gap-2">
              <Leaf className="h-4 w-4 text-green-500" /> 最近生活習慣
            </CardTitle>
          </CardHeader>
          <CardContent>
            {recentLifestyle ? (
              <div className="space-y-1">
                {recentLifestyle.sleepHours && (
                  <p className="text-sm">睡眠 <strong>{recentLifestyle.sleepHours}</strong> 小時</p>
                )}
                {recentLifestyle.stressLevel && (
                  <p className="text-sm">壓力 <strong>{recentLifestyle.stressLevel}</strong>/10</p>
                )}
                {recentLifestyle.exerciseMins && (
                  <p className="text-sm">運動 <strong>{recentLifestyle.exerciseMins}</strong> 分鐘</p>
                )}
                <p className="text-xs text-gray-400">{formatRelative(recentLifestyle.date)}</p>
              </div>
            ) : (
              <p className="text-sm text-gray-400">尚無記錄</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity & AI Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Heart className="h-5 w-5 text-red-500" /> 近期症狀
            </CardTitle>
          </CardHeader>
          <CardContent>
            {recentSymptoms.length > 0 ? (
              <ul className="space-y-3">
                {recentSymptoms.map((s) => (
                  <li key={s.id} className="flex items-start justify-between">
                    <div>
                      <span className="font-medium text-gray-800">{s.name}</span>
                      {s.location && <span className="text-gray-500 text-sm ml-2">（{s.location}）</span>}
                      <p className="text-xs text-gray-400">{formatDateTime(s.recordedAt)}</p>
                    </div>
                    <Badge variant={s.severity >= 7 ? "destructive" : s.severity >= 4 ? "warning" : "success"}>
                      {s.severity}/10
                    </Badge>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-gray-400">近期無症狀記錄</p>
            )}
            <div className="mt-4">
              <Link href="/symptoms">
                <Button variant="outline" size="sm">查看全部</Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-blue-500" /> 最新 AI 分析
            </CardTitle>
          </CardHeader>
          <CardContent>
            {latestAnalysis ? (
              <div>
                {(() => {
                  let result: Record<string, unknown> = {};
                  try { result = JSON.parse(latestAnalysis.resultJson); } catch {}
                  return (
                    <div className="space-y-3">
                      <p className="text-sm text-gray-600">
                        {(result.summary as string) ?? "分析完成"}
                      </p>
                      {Array.isArray(result.concerns) && result.concerns.length > 0 && (
                        <div>
                          <p className="text-xs font-semibold text-gray-500 mb-1">需要關注</p>
                          {(result.concerns as {topic: string; urgency: string}[]).slice(0, 2).map((c, i) => (
                            <div key={i} className="flex items-center gap-2 mb-1">
                              <Badge variant={c.urgency === "urgent" ? "destructive" : "warning"}>
                                {c.topic}
                              </Badge>
                            </div>
                          ))}
                        </div>
                      )}
                      <p className="text-xs text-gray-400">
                        {formatRelative(latestAnalysis.createdAt)}
                      </p>
                    </div>
                  );
                })()}
              </div>
            ) : (
              <div className="text-center py-4">
                <TrendingUp className="h-8 w-8 text-gray-300 mx-auto mb-2" />
                <p className="text-sm text-gray-400">尚無 AI 分析記錄</p>
                <Link href="/analysis" className="mt-2 inline-block">
                  <Button size="sm">開始分析</Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Medical Reports */}
      {recentReports.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-orange-500" /> 最近上傳的報告
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {recentReports.map((r) => (
                <Link key={r.id} href={`/reports/${r.id}`}>
                  <div className="p-3 rounded-lg border border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-colors cursor-pointer">
                    <p className="font-medium text-sm text-gray-800 truncate">{r.fileName}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {r.reportType ?? "報告"} · {formatRelative(r.uploadedAt)}
                    </p>
                    {r.ocrConfidence && (
                      <Badge variant="secondary" className="mt-1 text-xs">
                        OCR: {r.ocrConfidence}
                      </Badge>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
