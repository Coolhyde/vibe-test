"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Leaf, ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function NewLifestylePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    date: new Date().toISOString().split("T")[0],
    sleepHours: "",
    sleepQuality: "",
    bedtime: "",
    wakeTime: "",
    exerciseType: "",
    exerciseMins: "",
    exerciseIntensity: "",
    waterLiters: "",
    mealsCount: "",
    dietNotes: "",
    stressLevel: "",
    moodScore: "",
    notes: "",
  });

  const n = (v: string) => v ? parseFloat(v) : null;
  const ni = (v: string) => v ? parseInt(v) : null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await fetch("/api/lifestyle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date: form.date,
          sleepHours: n(form.sleepHours),
          sleepQuality: ni(form.sleepQuality),
          bedtime: form.bedtime || null,
          wakeTime: form.wakeTime || null,
          exerciseType: form.exerciseType || null,
          exerciseMins: ni(form.exerciseMins),
          exerciseIntensity: ni(form.exerciseIntensity),
          waterLiters: n(form.waterLiters),
          mealsCount: ni(form.mealsCount),
          dietNotes: form.dietNotes || null,
          stressLevel: ni(form.stressLevel),
          moodScore: ni(form.moodScore),
          notes: form.notes || null,
        }),
      });
      router.push("/lifestyle");
    } finally {
      setLoading(false);
    }
  };

  const SliderField = ({ id, label, value, min = 1, max }: { id: keyof typeof form; label: string; value: string; min?: number; max: number }) => (
    <div>
      <Label htmlFor={id}>{label}：<strong>{value || "—"}</strong>/{max}</Label>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        value={value || ""}
        onChange={(e) => setForm({ ...form, [id]: e.target.value })}
        className="w-full mt-1 accent-blue-600"
      />
    </div>
  );

  return (
    <div className="max-w-2xl space-y-4">
      <div className="flex items-center gap-3">
        <Link href="/lifestyle">
          <Button variant="ghost" size="icon"><ArrowLeft className="h-4 w-4" /></Button>
        </Link>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Leaf className="h-6 w-6 text-green-500" /> 記錄生活習慣
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <Card>
          <CardHeader><CardTitle>基本</CardTitle></CardHeader>
          <CardContent>
            <div>
              <Label htmlFor="date">日期</Label>
              <Input
                id="date"
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="mt-1"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>睡眠</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="sleepHours">睡眠時數（小時）</Label>
                <Input
                  id="sleepHours"
                  type="number"
                  step="0.5"
                  min="0"
                  max="24"
                  placeholder="例：7.5"
                  value={form.sleepHours}
                  onChange={(e) => setForm({ ...form, sleepHours: e.target.value })}
                  className="mt-1"
                />
              </div>
              <SliderField id="sleepQuality" label="睡眠品質" value={form.sleepQuality} max={5} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="bedtime">就寢時間</Label>
                <Input
                  id="bedtime"
                  type="time"
                  value={form.bedtime}
                  onChange={(e) => setForm({ ...form, bedtime: e.target.value })}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="wakeTime">起床時間</Label>
                <Input
                  id="wakeTime"
                  type="time"
                  value={form.wakeTime}
                  onChange={(e) => setForm({ ...form, wakeTime: e.target.value })}
                  className="mt-1"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>運動</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="exerciseType">運動類型</Label>
                <Input
                  id="exerciseType"
                  placeholder="例：走路、跑步、游泳"
                  value={form.exerciseType}
                  onChange={(e) => setForm({ ...form, exerciseType: e.target.value })}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="exerciseMins">時間（分鐘）</Label>
                <Input
                  id="exerciseMins"
                  type="number"
                  placeholder="例：30"
                  value={form.exerciseMins}
                  onChange={(e) => setForm({ ...form, exerciseMins: e.target.value })}
                  className="mt-1"
                />
              </div>
            </div>
            <SliderField id="exerciseIntensity" label="運動強度" value={form.exerciseIntensity} max={5} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>飲食</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="waterLiters">喝水量（公升）</Label>
                <Input
                  id="waterLiters"
                  type="number"
                  step="0.1"
                  placeholder="例：1.5"
                  value={form.waterLiters}
                  onChange={(e) => setForm({ ...form, waterLiters: e.target.value })}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="mealsCount">餐數</Label>
                <Select
                  id="mealsCount"
                  value={form.mealsCount}
                  onChange={(e) => setForm({ ...form, mealsCount: e.target.value })}
                  className="mt-1"
                >
                  <option value="">請選擇</option>
                  <option value="1">1餐</option>
                  <option value="2">2餐</option>
                  <option value="3">3餐</option>
                  <option value="4">4餐</option>
                </Select>
              </div>
            </div>
            <div>
              <Label htmlFor="dietNotes">飲食備註</Label>
              <Input
                id="dietNotes"
                placeholder="例：多蔬菜少糖、外食、吃太多..."
                value={form.dietNotes}
                onChange={(e) => setForm({ ...form, dietNotes: e.target.value })}
                className="mt-1"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>心理狀態</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <SliderField id="stressLevel" label="壓力程度" value={form.stressLevel} max={10} />
            <SliderField id="moodScore" label="心情分數" value={form.moodScore} max={10} />
            <div>
              <Label htmlFor="notes">備註</Label>
              <Textarea
                id="notes"
                placeholder="今天的感受或其他備註..."
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                className="mt-1"
              />
            </div>
          </CardContent>
        </Card>

        <div className="flex gap-3">
          <Button type="submit" disabled={loading}>
            {loading ? "儲存中..." : "儲存"}
          </Button>
          <Link href="/lifestyle">
            <Button type="button" variant="outline">取消</Button>
          </Link>
        </div>
      </form>
    </div>
  );
}
