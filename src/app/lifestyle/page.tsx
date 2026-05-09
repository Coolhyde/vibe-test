import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";
import { Leaf, Plus, Moon, Zap, Droplets, Brain } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function LifestylePage() {
  const entries = await prisma.lifestyleEntry.findMany({
    orderBy: { date: "desc" },
    take: 30,
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Leaf className="h-6 w-6 text-green-500" /> 生活習慣
          </h1>
          <p className="text-gray-500 mt-1">追蹤睡眠、運動、飲食與心理狀態</p>
        </div>
        <Link href="/lifestyle/new">
          <Button><Plus className="h-4 w-4 mr-1" /> 記錄今天</Button>
        </Link>
      </div>

      {entries.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Leaf className="h-12 w-12 text-gray-200 mx-auto mb-3" />
            <p className="text-gray-400">尚無生活習慣記錄</p>
            <Link href="/lifestyle/new" className="mt-3 inline-block">
              <Button size="sm">開始記錄</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {entries.map((e) => (
            <Card key={e.id}>
              <CardContent className="pt-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-gray-900">{formatDate(e.date)}</h3>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <Moon className="h-4 w-4 text-blue-400" />
                    <div>
                      <p className="text-xs text-gray-500">睡眠</p>
                      <p className="font-medium">
                        {e.sleepHours ? `${e.sleepHours}h` : "—"}
                        {e.sleepQuality ? ` (品質${e.sleepQuality}/5)` : ""}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Zap className="h-4 w-4 text-yellow-500" />
                    <div>
                      <p className="text-xs text-gray-500">運動</p>
                      <p className="font-medium">
                        {e.exerciseMins ? `${e.exerciseMins}分鐘` : "—"}
                        {e.exerciseType ? ` (${e.exerciseType})` : ""}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Droplets className="h-4 w-4 text-cyan-500" />
                    <div>
                      <p className="text-xs text-gray-500">喝水</p>
                      <p className="font-medium">{e.waterLiters ? `${e.waterLiters}L` : "—"}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Brain className="h-4 w-4 text-purple-500" />
                    <div>
                      <p className="text-xs text-gray-500">壓力/心情</p>
                      <p className="font-medium">
                        {e.stressLevel ? `壓力${e.stressLevel}` : "—"}
                        {e.moodScore ? ` / 心情${e.moodScore}` : ""}
                      </p>
                    </div>
                  </div>
                </div>
                {e.notes && <p className="text-sm text-gray-500 mt-2 border-t pt-2">{e.notes}</p>}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
