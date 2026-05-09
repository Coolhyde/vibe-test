import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { VitalsChart } from "@/components/vitals/VitalsChart";
import { formatDateTime, bpCategory } from "@/lib/utils";
import { Plus, Activity } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function VitalsPage() {
  const vitals = await prisma.vital.findMany({
    orderBy: { recordedAt: "desc" },
    take: 60,
  });

  const chartData = [...vitals].reverse().map((v) => ({
    date: v.recordedAt.toISOString().split("T")[0],
    weightKg: v.weightKg,
    bpSystolic: v.bpSystolic,
    bpDiastolic: v.bpDiastolic,
    heartRateBpm: v.heartRateBpm,
    bloodSugarMgdl: v.bloodSugarMgdl,
    temperatureC: v.temperatureC,
  }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Activity className="h-6 w-6 text-blue-500" /> 生理指標
          </h1>
          <p className="text-gray-500 mt-1">追蹤體重、血壓、血糖、心跳等指標</p>
        </div>
        <Link href="/vitals/new">
          <Button>
            <Plus className="h-4 w-4 mr-1" /> 新增記錄
          </Button>
        </Link>
      </div>

      {chartData.length > 1 && <VitalsChart data={chartData} />}

      <Card>
        <CardHeader>
          <CardTitle>所有記錄</CardTitle>
        </CardHeader>
        <CardContent>
          {vitals.length === 0 ? (
            <div className="text-center py-8">
              <Activity className="h-12 w-12 text-gray-200 mx-auto mb-3" />
              <p className="text-gray-400">尚無生理指標記錄</p>
              <Link href="/vitals/new" className="mt-3 inline-block">
                <Button size="sm">新增第一筆</Button>
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-gray-500">
                    <th className="pb-2 pr-4">時間</th>
                    <th className="pb-2 pr-4">體重</th>
                    <th className="pb-2 pr-4">血壓</th>
                    <th className="pb-2 pr-4">心跳</th>
                    <th className="pb-2 pr-4">血糖</th>
                    <th className="pb-2 pr-4">體溫</th>
                    <th className="pb-2">備註</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {vitals.map((v) => {
                    const bp = v.bpSystolic && v.bpDiastolic
                      ? bpCategory(v.bpSystolic, v.bpDiastolic)
                      : null;
                    return (
                      <tr key={v.id} className="hover:bg-gray-50">
                        <td className="py-2 pr-4 text-gray-600 whitespace-nowrap">
                          {formatDateTime(v.recordedAt)}
                        </td>
                        <td className="py-2 pr-4">
                          {v.weightKg ? `${v.weightKg} kg` : "—"}
                        </td>
                        <td className="py-2 pr-4">
                          {v.bpSystolic ? (
                            <span>
                              {v.bpSystolic}/{v.bpDiastolic}{" "}
                              {bp && <span className={`text-xs ${bp.color}`}>{bp.label}</span>}
                            </span>
                          ) : "—"}
                        </td>
                        <td className="py-2 pr-4">
                          {v.heartRateBpm ? `${v.heartRateBpm} bpm` : "—"}
                        </td>
                        <td className="py-2 pr-4">
                          {v.bloodSugarMgdl
                            ? `${v.bloodSugarMgdl} mg/dL${v.bloodSugarContext ? ` (${v.bloodSugarContext})` : ""}`
                            : "—"}
                        </td>
                        <td className="py-2 pr-4">
                          {v.temperatureC ? `${v.temperatureC}°C` : "—"}
                        </td>
                        <td className="py-2 text-gray-500 text-xs">{v.notes ?? "—"}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
