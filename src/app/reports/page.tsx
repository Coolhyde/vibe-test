import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDate, formatRelative } from "@/lib/utils";
import { FileText, Plus, Upload } from "lucide-react";

export const dynamic = "force-dynamic";

const reportTypeLabel: Record<string, string> = {
  blood_test: "血液檢查",
  ecg: "心電圖",
  x_ray: "X光",
  ultrasound: "超音波",
  general_checkup: "健康檢查",
  prescription: "處方箋",
  other: "其他",
};

const confidenceVariant: Record<string, "success" | "warning" | "destructive"> = {
  high: "success",
  medium: "warning",
  low: "destructive",
};

export default async function ReportsPage() {
  const reports = await prisma.medicalReport.findMany({
    orderBy: { uploadedAt: "desc" },
    select: {
      id: true,
      uploadedAt: true,
      fileName: true,
      fileType: true,
      reportDate: true,
      reportType: true,
      ocrConfidence: true,
      notes: true,
      structuredJson: true,
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <FileText className="h-6 w-6 text-orange-500" /> 醫療報告
          </h1>
          <p className="text-gray-500 mt-1">上傳健檢報告，AI 自動提取數值</p>
        </div>
        <Link href="/reports/upload">
          <Button><Upload className="h-4 w-4 mr-1" /> 上傳報告</Button>
        </Link>
      </div>

      {reports.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <FileText className="h-12 w-12 text-gray-200 mx-auto mb-3" />
            <p className="text-gray-400 mb-3">尚無醫療報告</p>
            <Link href="/reports/upload">
              <Button size="sm">上傳第一份報告</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {reports.map((r) => {
            let findings: {name: string; value: unknown; status: string}[] = [];
            try {
              const parsed = r.structuredJson ? JSON.parse(r.structuredJson) : {};
              findings = parsed.findings ?? [];
            } catch {}

            const abnormal = findings.filter((f) => f.status !== "normal" && f.status !== null);

            return (
              <Link key={r.id} href={`/reports/${r.id}`}>
                <div className="p-4 rounded-xl border border-gray-200 bg-white hover:shadow-md hover:border-blue-300 transition-all cursor-pointer h-full">
                  <div className="flex items-start justify-between mb-2">
                    <FileText className="h-5 w-5 text-orange-400 flex-shrink-0" />
                    <div className="flex gap-1">
                      {r.reportType && (
                        <Badge variant="secondary" className="text-xs">
                          {reportTypeLabel[r.reportType] ?? r.reportType}
                        </Badge>
                      )}
                      {r.ocrConfidence && (
                        <Badge variant={confidenceVariant[r.ocrConfidence] ?? "secondary"} className="text-xs">
                          {r.ocrConfidence}
                        </Badge>
                      )}
                    </div>
                  </div>
                  <p className="font-medium text-gray-800 truncate mt-2">{r.fileName}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    {r.reportDate ? `報告日期：${formatDate(r.reportDate)}` : formatRelative(r.uploadedAt)}
                  </p>
                  {abnormal.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {abnormal.slice(0, 3).map((f, i) => (
                        <Badge key={i} variant={f.status === "high" || f.status === "abnormal" ? "destructive" : "warning"} className="text-xs">
                          {f.name}
                        </Badge>
                      ))}
                      {abnormal.length > 3 && (
                        <Badge variant="secondary" className="text-xs">+{abnormal.length - 3}</Badge>
                      )}
                    </div>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
