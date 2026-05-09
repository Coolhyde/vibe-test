"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Activity, ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function NewVitalPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    recordedAt: new Date().toISOString().slice(0, 16),
    weightKg: "",
    bpSystolic: "",
    bpDiastolic: "",
    bloodSugarMgdl: "",
    bloodSugarContext: "",
    heartRateBpm: "",
    temperatureC: "",
    oxygenSatPct: "",
    notes: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await fetch("/api/vitals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recordedAt: form.recordedAt,
          weightKg: form.weightKg ? parseFloat(form.weightKg) : null,
          bpSystolic: form.bpSystolic ? parseInt(form.bpSystolic) : null,
          bpDiastolic: form.bpDiastolic ? parseInt(form.bpDiastolic) : null,
          bloodSugarMgdl: form.bloodSugarMgdl ? parseFloat(form.bloodSugarMgdl) : null,
          bloodSugarContext: form.bloodSugarContext || null,
          heartRateBpm: form.heartRateBpm ? parseInt(form.heartRateBpm) : null,
          temperatureC: form.temperatureC ? parseFloat(form.temperatureC) : null,
          oxygenSatPct: form.oxygenSatPct ? parseInt(form.oxygenSatPct) : null,
          notes: form.notes || null,
        }),
      });
      router.push("/vitals");
    } finally {
      setLoading(false);
    }
  };

  const field = (key: keyof typeof form, label: string, type = "number", placeholder = "") => (
    <div>
      <Label htmlFor={key}>{label}</Label>
      <Input
        id={key}
        type={type}
        placeholder={placeholder}
        value={form[key]}
        onChange={(e) => setForm({ ...form, [key]: e.target.value })}
        className="mt-1"
      />
    </div>
  );

  return (
    <div className="max-w-2xl space-y-4">
      <div className="flex items-center gap-3">
        <Link href="/vitals">
          <Button variant="ghost" size="icon"><ArrowLeft className="h-4 w-4" /></Button>
        </Link>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Activity className="h-6 w-6 text-blue-500" /> 新增生理指標
        </h1>
      </div>

      <Card>
        <CardHeader><CardTitle>填寫測量數值</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="recordedAt">測量時間</Label>
              <Input
                id="recordedAt"
                type="datetime-local"
                value={form.recordedAt}
                onChange={(e) => setForm({ ...form, recordedAt: e.target.value })}
                className="mt-1"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              {field("weightKg", "體重（kg）", "number", "例：65.5")}
              {field("heartRateBpm", "心跳（bpm）", "number", "例：72")}
            </div>

            <div>
              <Label>血壓（mmHg）</Label>
              <div className="grid grid-cols-2 gap-3 mt-1">
                <Input
                  type="number"
                  placeholder="收縮壓（例：120）"
                  value={form.bpSystolic}
                  onChange={(e) => setForm({ ...form, bpSystolic: e.target.value })}
                />
                <Input
                  type="number"
                  placeholder="舒張壓（例：80）"
                  value={form.bpDiastolic}
                  onChange={(e) => setForm({ ...form, bpDiastolic: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="bloodSugar">血糖（mg/dL）</Label>
                <Input
                  id="bloodSugar"
                  type="number"
                  placeholder="例：95"
                  value={form.bloodSugarMgdl}
                  onChange={(e) => setForm({ ...form, bloodSugarMgdl: e.target.value })}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="bloodSugarCtx">血糖測量時機</Label>
                <Select
                  id="bloodSugarCtx"
                  value={form.bloodSugarContext}
                  onChange={(e) => setForm({ ...form, bloodSugarContext: e.target.value })}
                  className="mt-1"
                >
                  <option value="">請選擇</option>
                  <option value="fasting">空腹</option>
                  <option value="post_meal_2h">飯後2小時</option>
                  <option value="random">隨機</option>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {field("temperatureC", "體溫（°C）", "number", "例：36.5")}
              {field("oxygenSatPct", "血氧（%）", "number", "例：98")}
            </div>

            <div>
              <Label htmlFor="notes">備註</Label>
              <Textarea
                id="notes"
                placeholder="任何補充說明..."
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                className="mt-1"
              />
            </div>

            <div className="flex gap-3 pt-2">
              <Button type="submit" disabled={loading}>
                {loading ? "儲存中..." : "儲存"}
              </Button>
              <Link href="/vitals">
                <Button type="button" variant="outline">取消</Button>
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
