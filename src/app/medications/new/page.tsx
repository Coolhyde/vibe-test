"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Pill, ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function NewMedicationPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "",
    dosage: "",
    frequency: "",
    route: "",
    prescribedFor: "",
    startDate: new Date().toISOString().split("T")[0],
    notes: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.dosage || !form.frequency) return;
    setLoading(true);
    try {
      await fetch("/api/medications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          route: form.route || null,
          prescribedFor: form.prescribedFor || null,
          notes: form.notes || null,
        }),
      });
      router.push("/medications");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-4">
      <div className="flex items-center gap-3">
        <Link href="/medications">
          <Button variant="ghost" size="icon"><ArrowLeft className="h-4 w-4" /></Button>
        </Link>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Pill className="h-6 w-6 text-purple-500" /> 新增藥物
        </h1>
      </div>

      <Card>
        <CardHeader><CardTitle>藥物資訊</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="name">藥物名稱 *</Label>
              <Input
                id="name"
                required
                placeholder="例：阿斯匹靈、降血壓藥..."
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="mt-1"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="dosage">劑量 *</Label>
                <Input
                  id="dosage"
                  required
                  placeholder="例：10mg、1顆"
                  value={form.dosage}
                  onChange={(e) => setForm({ ...form, dosage: e.target.value })}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="frequency">服用頻率 *</Label>
                <Select
                  id="frequency"
                  required
                  value={form.frequency}
                  onChange={(e) => setForm({ ...form, frequency: e.target.value })}
                  className="mt-1"
                >
                  <option value="">請選擇</option>
                  <option value="每日一次">每日一次</option>
                  <option value="每日兩次">每日兩次</option>
                  <option value="每日三次">每日三次</option>
                  <option value="每隔一天">每隔一天</option>
                  <option value="每週一次">每週一次</option>
                  <option value="需要時服用">需要時服用</option>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="route">給藥途徑</Label>
                <Select
                  id="route"
                  value={form.route}
                  onChange={(e) => setForm({ ...form, route: e.target.value })}
                  className="mt-1"
                >
                  <option value="">請選擇</option>
                  <option value="口服">口服</option>
                  <option value="外用">外用</option>
                  <option value="注射">注射</option>
                  <option value="吸入">吸入</option>
                  <option value="舌下">舌下</option>
                </Select>
              </div>
              <div>
                <Label htmlFor="startDate">開始日期</Label>
                <Input
                  id="startDate"
                  type="date"
                  value={form.startDate}
                  onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                  className="mt-1"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="prescribedFor">用途/適應症</Label>
              <Input
                id="prescribedFor"
                placeholder="例：高血壓、胃酸過多..."
                value={form.prescribedFor}
                onChange={(e) => setForm({ ...form, prescribedFor: e.target.value })}
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="notes">備註</Label>
              <Textarea
                id="notes"
                placeholder="其他補充說明..."
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                className="mt-1"
              />
            </div>

            <div className="flex gap-3 pt-2">
              <Button type="submit" disabled={loading || !form.name || !form.dosage || !form.frequency}>
                {loading ? "儲存中..." : "儲存"}
              </Button>
              <Link href="/medications">
                <Button type="button" variant="outline">取消</Button>
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
