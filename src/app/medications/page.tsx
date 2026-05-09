import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";
import { Pill, Plus, CheckCircle2 } from "lucide-react";
import { LogDoseButton } from "@/components/medications/LogDoseButton";

export const dynamic = "force-dynamic";

export default async function MedicationsPage() {
  const medications = await prisma.medication.findMany({
    orderBy: [{ isActive: "desc" }, { createdAt: "desc" }],
    include: {
      doses: { orderBy: { takenAt: "desc" }, take: 1 },
    },
  });

  const active = medications.filter((m) => m.isActive);
  const inactive = medications.filter((m) => !m.isActive);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Pill className="h-6 w-6 text-purple-500" /> 藥物管理
          </h1>
          <p className="text-gray-500 mt-1">管理藥物與服藥記錄</p>
        </div>
        <Link href="/medications/new">
          <Button><Plus className="h-4 w-4 mr-1" /> 新增藥物</Button>
        </Link>
      </div>

      {active.length === 0 && inactive.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Pill className="h-12 w-12 text-gray-200 mx-auto mb-3" />
            <p className="text-gray-400">尚無藥物記錄</p>
            <Link href="/medications/new" className="mt-3 inline-block">
              <Button size="sm">新增第一筆</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <>
          {active.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold text-gray-700 mb-3">服藥中</h2>
              <div className="grid gap-4 md:grid-cols-2">
                {active.map((m) => (
                  <Card key={m.id}>
                    <CardContent className="pt-4">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-semibold text-gray-900">{m.name}</h3>
                          <p className="text-sm text-gray-600">
                            {m.dosage} · {m.frequency}
                          </p>
                          {m.prescribedFor && (
                            <p className="text-xs text-gray-500 mt-1">用途：{m.prescribedFor}</p>
                          )}
                          <p className="text-xs text-gray-400 mt-1">
                            開始：{formatDate(m.startDate)}
                          </p>
                          {m.doses[0] && (
                            <p className="text-xs text-green-600 mt-1 flex items-center gap-1">
                              <CheckCircle2 className="h-3 w-3" />
                              最近服藥：{formatDate(m.doses[0].takenAt)}
                            </p>
                          )}
                        </div>
                        <Badge variant="success">服藥中</Badge>
                      </div>
                      <div className="mt-3">
                        <LogDoseButton medicationId={m.id} />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {inactive.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold text-gray-500 mb-3">已停藥</h2>
              <div className="grid gap-3 md:grid-cols-2">
                {inactive.map((m) => (
                  <div
                    key={m.id}
                    className="p-4 rounded-lg border border-gray-200 bg-gray-50 opacity-70"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-medium text-gray-700 line-through">{m.name}</p>
                        <p className="text-sm text-gray-500">{m.dosage} · {m.frequency}</p>
                        {m.endDate && (
                          <p className="text-xs text-gray-400">停藥：{formatDate(m.endDate)}</p>
                        )}
                      </div>
                      <Badge variant="secondary">已停用</Badge>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
