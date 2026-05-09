import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDate, formatDateTime } from "@/lib/utils";
import { FileText, ArrowLeft } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function ReportDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const report = await prisma.medicalReport.findUnique({ where: { id: parseInt(id) } });
  if (!report) notFound();

  let structured: Record<string, unknown> = {};
  try {
    if (report.structuredJson) structured = JSON.parse(report.structuredJson);
  } catch {}

  const findings = (structured.findings ?? []) as {
    name: string; value: string; unit: string | null; referenceRange: string | null;
    status: string | null; category: string;
  }[];

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/reports">
          <Button variant="ghost" size="icon"><ArrowLeft className="h-4 w-4" /></Button>
        </Link>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <FileText className="h-6 w-6 text-orange-500" /> {report.fileName}
        </h1>
      </div>

      <div className="flex flex-wrap gap-2">
        {report.reportType && <Badge variant="secondary">{report.reportType}</Badge>}
        {report.ocrConfidence && (
          <Badge variant={report.ocrConfidence === "high" ? "success" : report.ocrConfidence === "medium" ? "warning" : "destructive"}>
            信心度：{report.ocrConfidence}
          </Badge>
        )}
        <span className="text-sm text-gray-500">上傳於 {formatDateTime(report.uploadedAt)}</span>
        {report.reportDate && <span className="text-sm text-gray-500">報告日期：{formatDate(report.reportDate)}</span>}
      </div>

      {report.fileBase64 && (
        <Card>
          <CardContent className="pt-4">
            <img
              src={`data:${report.fileType};base64,${report.fileBase64}`}
              alt={report.fileName}
              className="max-w-full rounded-lg"
            />
          </CardContent>
        </Card>
      )}

      {findings.length > 0 && (
        <Card>
          <CardHeader><CardTitle>檢驗項目</CardTitle></CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-gray-500">
                    <th className="pb-2 pr-4">項目</th>
                    <th className="pb-2 pr-4">數值</th>
                    <th className="pb-2 pr-4">單位</th>
                    <th className="pb-2 pr-4">參考範圍</th>
                    <th className="pb-2">狀態</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {findings.map((f, i) => (
                    <tr key={i} className={f.status && f.status !== "normal" ? "bg-red-50" : ""}>
                      <td className="py-2 pr-4 font-medium">{f.name}</td>
                      <td className="py-2 pr-4">{f.value}</td>
                      <td className="py-2 pr-4 text-gray-500">{f.unit ?? "—"}</td>
                      <td className="py-2 pr-4 text-gray-500">{f.referenceRange ?? "—"}</td>
                      <td className="py-2">
                        {f.status && f.status !== "null" ? (
                          <Badge variant={
                            f.status === "normal" ? "success" :
                            f.status === "high" || f.status === "abnormal" ? "destructive" : "warning"
                          }>
                            {f.status === "normal" ? "正常" :
                             f.status === "high" ? "偏高" :
                             f.status === "low" ? "偏低" : "異常"}
                          </Badge>
                        ) : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {Boolean(structured.diagnosis || structured.doctorNotes) && (
        <Card>
          <CardHeader><CardTitle>醫師意見</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {Boolean(structured.diagnosis) && (
              <div>
                <p className="text-xs text-gray-500">診斷</p>
                <p className="text-sm">{String(structured.diagnosis)}</p>
              </div>
            )}
            {Boolean(structured.doctorNotes) && (
              <div>
                <p className="text-xs text-gray-500">醫師備註</p>
                <p className="text-sm">{String(structured.doctorNotes)}</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {report.rawOcrText && (
        <Card>
          <CardHeader><CardTitle>原始文字</CardTitle></CardHeader>
          <CardContent>
            <pre className="text-xs text-gray-600 whitespace-pre-wrap max-h-64 overflow-y-auto bg-gray-50 p-3 rounded-lg">
              {report.rawOcrText}
            </pre>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
