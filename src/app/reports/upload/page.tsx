"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FileText, Upload, ArrowLeft, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import Link from "next/link";

interface OcrFinding {
  name: string;
  value: string;
  unit: string | null;
  referenceRange: string | null;
  status: string | null;
  category: string;
}

interface OcrResult {
  reportType?: string;
  reportDate?: string;
  findings?: OcrFinding[];
  diagnosis?: string;
  doctorNotes?: string;
  confidence?: string;
  rawText?: string;
  error?: string;
}

export default function UploadReportPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<OcrResult | null>(null);
  const [reportId, setReportId] = useState<number | null>(null);
  const [notes, setNotes] = useState("");
  const [savingVital, setSavingVital] = useState<number | null>(null);
  const [savedVitals, setSavedVitals] = useState<Set<number>>(new Set());

  const VITAL_FIELD_MAP: Record<string, { key: string; label: string }> = {
    血糖: { key: "bloodSugarMgdl", label: "血糖" },
    血壓: { key: "bpSystolic", label: "血壓" },
    心跳: { key: "heartRateBpm", label: "心跳" },
    體重: { key: "weightKg", label: "體重" },
  };

  const handleFile = (f: File) => {
    setFile(f);
    setResult(null);
    const reader = new FileReader();
    reader.onload = (e) => setPreview(e.target?.result as string);
    reader.readAsDataURL(f);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const f = e.dataTransfer.files[0];
    if (f && f.type.startsWith("image/")) handleFile(f);
  };

  const handleUpload = async () => {
    if (!file || !preview) return;
    setLoading(true);
    try {
      const base64 = preview.split(",")[1];
      const res = await fetch("/api/reports/ocr", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          base64Image: base64,
          mimeType: file.type,
          fileName: file.name,
          notes: notes || null,
        }),
      });
      const data = await res.json();
      setResult(data.structured);
      setReportId(data.report.id);
    } catch {
      setResult({ error: "處理失敗，請再試一次" });
    } finally {
      setLoading(false);
    }
  };

  const saveAsVital = async (finding: OcrFinding, idx: number) => {
    setSavingVital(idx);
    const numVal = parseFloat(finding.value);
    if (isNaN(numVal)) { setSavingVital(null); return; }

    const vitalMap: Record<string, Partial<Record<string, number | string>>> = {
      glucose: { bloodSugarMgdl: numVal, bloodSugarContext: "random" },
    };

    const body: Record<string, unknown> = { notes: `來自報告 ID:${reportId}` };
    if (finding.category === "glucose") {
      body.bloodSugarMgdl = numVal;
    }

    await fetch("/api/vitals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    setSavedVitals((prev) => new Set([...prev, idx]));
    setSavingVital(null);
  };

  const statusColor = (status: string | null) => {
    if (!status || status === "normal") return "success";
    if (status === "low") return "warning";
    return "destructive";
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/reports">
          <Button variant="ghost" size="icon"><ArrowLeft className="h-4 w-4" /></Button>
        </Link>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Upload className="h-6 w-6 text-orange-500" /> 上傳醫療報告
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-4">
          <Card>
            <CardHeader><CardTitle>選擇圖片</CardTitle></CardHeader>
            <CardContent>
              <div
                onDrop={handleDrop}
                onDragOver={(e) => e.preventDefault()}
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-colors"
              >
                {preview ? (
                  <img src={preview} alt="預覽" className="max-h-64 mx-auto rounded-lg object-contain" />
                ) : (
                  <>
                    <FileText className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-600 font-medium">拖放圖片到這裡</p>
                    <p className="text-gray-400 text-sm mt-1">或點擊選擇檔案（支援 JPG、PNG）</p>
                  </>
                )}
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
              />
              {file && (
                <p className="text-sm text-gray-600 mt-2 text-center">
                  已選擇：{file.name}
                </p>
              )}
            </CardContent>
          </Card>

          <div>
            <Label htmlFor="notes">備註（選填）</Label>
            <Input
              id="notes"
              placeholder="例：2024年度健康檢查"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="mt-1"
            />
          </div>

          <Button
            onClick={handleUpload}
            disabled={!file || loading}
            className="w-full"
          >
            {loading ? (
              <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> AI 分析中...</>
            ) : (
              <><Upload className="h-4 w-4 mr-2" /> 開始 OCR 分析</>
            )}
          </Button>
        </div>

        {result && (
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  {result.error ? (
                    <AlertCircle className="h-5 w-5 text-red-500" />
                  ) : (
                    <CheckCircle2 className="h-5 w-5 text-green-500" />
                  )}
                  OCR 結果
                  {result.confidence && (
                    <Badge variant={statusColor(result.confidence === "high" ? "normal" : result.confidence === "medium" ? "low" : "high")}>
                      信心度：{result.confidence}
                    </Badge>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {result.error ? (
                  <p className="text-red-600">{result.error}</p>
                ) : (
                  <div className="space-y-4">
                    {result.reportType && (
                      <div>
                        <p className="text-xs text-gray-500">報告類型</p>
                        <p className="font-medium">{result.reportType}</p>
                      </div>
                    )}
                    {result.diagnosis && (
                      <div>
                        <p className="text-xs text-gray-500">診斷</p>
                        <p className="text-sm">{result.diagnosis}</p>
                      </div>
                    )}
                    {result.findings && result.findings.length > 0 && (
                      <div>
                        <p className="text-xs text-gray-500 mb-2">檢驗項目</p>
                        <div className="space-y-2 max-h-80 overflow-y-auto">
                          {result.findings.map((f, i) => (
                            <div
                              key={i}
                              className="flex items-center justify-between p-2 rounded-lg bg-gray-50 text-sm"
                            >
                              <div className="flex-1">
                                <span className="font-medium">{f.name}</span>
                                <span className="ml-2 text-gray-700">{f.value} {f.unit}</span>
                                {f.referenceRange && (
                                  <span className="text-xs text-gray-400 ml-1">({f.referenceRange})</span>
                                )}
                              </div>
                              <div className="flex items-center gap-2">
                                {f.status && f.status !== "null" && (
                                  <Badge variant={statusColor(f.status)} className="text-xs">
                                    {f.status === "normal" ? "正常" : f.status === "high" ? "偏高" : f.status === "low" ? "偏低" : "異常"}
                                  </Badge>
                                )}
                                {f.category === "glucose" && !savedVitals.has(i) && (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => saveAsVital(f, i)}
                                    disabled={savingVital === i}
                                    className="text-xs h-7"
                                  >
                                    {savingVital === i ? "存入..." : "加入紀錄"}
                                  </Button>
                                )}
                                {savedVitals.has(i) && (
                                  <Badge variant="success" className="text-xs">已存入</Badge>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            {reportId && (
              <div className="flex gap-3">
                <Link href={`/reports/${reportId}`}>
                  <Button variant="outline">查看完整報告</Button>
                </Link>
                <Link href="/reports">
                  <Button>回到報告列表</Button>
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
