import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDateTime, severityColor, severityLabel } from "@/lib/utils";
import { Heart, Plus } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function SymptomsPage() {
  const symptoms = await prisma.symptom.findMany({
    orderBy: { recordedAt: "desc" },
    take: 100,
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Heart className="h-6 w-6 text-red-500" /> 症狀記錄
          </h1>
          <p className="text-gray-500 mt-1">記錄身體不適與症狀</p>
        </div>
        <Link href="/symptoms/new">
          <Button><Plus className="h-4 w-4 mr-1" /> 新增症狀</Button>
        </Link>
      </div>

      <Card>
        <CardContent className="pt-6">
          {symptoms.length === 0 ? (
            <div className="text-center py-8">
              <Heart className="h-12 w-12 text-gray-200 mx-auto mb-3" />
              <p className="text-gray-400">尚無症狀記錄</p>
              <Link href="/symptoms/new" className="mt-3 inline-block">
                <Button size="sm">新增第一筆</Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {symptoms.map((s) => (
                <div
                  key={s.id}
                  className="flex items-start justify-between p-4 rounded-lg border border-gray-200 hover:bg-gray-50"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-gray-900">{s.name}</span>
                      {s.location && (
                        <Badge variant="secondary">{s.location}</Badge>
                      )}
                    </div>
                    {s.character && <p className="text-sm text-gray-600">性質：{s.character}</p>}
                    {s.duration && <p className="text-sm text-gray-600">持續時間：{s.duration}</p>}
                    {s.notes && <p className="text-sm text-gray-500">{s.notes}</p>}
                    <p className="text-xs text-gray-400">{formatDateTime(s.recordedAt)}</p>
                  </div>
                  <div className="text-right">
                    <span className={`text-2xl font-bold ${severityColor(s.severity)}`}>
                      {s.severity}
                    </span>
                    <p className={`text-xs ${severityColor(s.severity)}`}>
                      {severityLabel(s.severity)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
