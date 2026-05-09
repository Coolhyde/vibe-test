"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Heart, ArrowLeft } from "lucide-react";
import Link from "next/link";

const COMMON_SYMPTOMS = ["頭痛", "噁心", "疲倦", "胸痛", "腹痛", "背痛", "發燒", "咳嗽", "暈眩", "呼吸困難"];

export default function NewSymptomPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    recordedAt: new Date().toISOString().slice(0, 16),
    name: "",
    severity: 5,
    location: "",
    duration: "",
    character: "",
    notes: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name) return;
    setLoading(true);
    try {
      await fetch("/api/symptoms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          severity: Number(form.severity),
          location: form.location || null,
          duration: form.duration || null,
          character: form.character || null,
          notes: form.notes || null,
        }),
      });
      router.push("/symptoms");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-4">
      <div className="flex items-center gap-3">
        <Link href="/symptoms">
          <Button variant="ghost" size="icon"><ArrowLeft className="h-4 w-4" /></Button>
        </Link>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Heart className="h-6 w-6 text-red-500" /> 記錄症狀
        </h1>
      </div>

      <Card>
        <CardHeader><CardTitle>症狀詳情</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="recordedAt">時間</Label>
              <Input
                id="recordedAt"
                type="datetime-local"
                value={form.recordedAt}
                onChange={(e) => setForm({ ...form, recordedAt: e.target.value })}
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="name">症狀名稱 *</Label>
              <Input
                id="name"
                required
                placeholder="例：頭痛、噁心、胸悶..."
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="mt-1"
              />
              <div className="flex flex-wrap gap-2 mt-2">
                {COMMON_SYMPTOMS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setForm({ ...form, name: s })}
                    className="px-2 py-1 text-xs rounded-full bg-gray-100 hover:bg-blue-100 hover:text-blue-700 transition-colors"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <Label htmlFor="severity">嚴重程度：<strong>{form.severity}</strong>/10</Label>
              <input
                id="severity"
                type="range"
                min={1}
                max={10}
                value={form.severity}
                onChange={(e) => setForm({ ...form, severity: parseInt(e.target.value) })}
                className="w-full mt-1 accent-blue-600"
              />
              <div className="flex justify-between text-xs text-gray-400 mt-1">
                <span>1 輕微</span><span>5 中等</span><span>10 極重</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="location">位置</Label>
                <Input
                  id="location"
                  placeholder="例：左側頭部、上腹部"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="duration">持續時間</Label>
                <Input
                  id="duration"
                  placeholder="例：2小時、整天"
                  value={form.duration}
                  onChange={(e) => setForm({ ...form, duration: e.target.value })}
                  className="mt-1"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="character">性質描述</Label>
              <Input
                id="character"
                placeholder="例：悶痛、刺痛、脹痛、灼熱感"
                value={form.character}
                onChange={(e) => setForm({ ...form, character: e.target.value })}
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="notes">備註</Label>
              <Textarea
                id="notes"
                placeholder="其他補充（誘發因素、伴隨症狀等）..."
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                className="mt-1"
              />
            </div>

            <div className="flex gap-3 pt-2">
              <Button type="submit" disabled={loading || !form.name}>
                {loading ? "儲存中..." : "儲存"}
              </Button>
              <Link href="/symptoms">
                <Button type="button" variant="outline">取消</Button>
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
