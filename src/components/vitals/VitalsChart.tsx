"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type VitalDataPoint = {
  date: string;
  weightKg?: number | null;
  bpSystolic?: number | null;
  bpDiastolic?: number | null;
  heartRateBpm?: number | null;
  bloodSugarMgdl?: number | null;
  temperatureC?: number | null;
};

const TABS = [
  { key: "weight", label: "體重" },
  { key: "bp", label: "血壓" },
  { key: "heart", label: "心跳" },
  { key: "sugar", label: "血糖" },
];

export function VitalsChart({ data }: { data: VitalDataPoint[] }) {
  const [activeTab, setActiveTab] = useState("bp");

  return (
    <Card>
      <CardHeader>
        <CardTitle>趨勢圖</CardTitle>
        <div className="flex gap-2 mt-2">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                activeTab === tab.key
                  ? "bg-blue-600 text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={280}>
          {activeTab === "bp" ? (
            <LineChart data={data} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="date" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey="bpSystolic"
                name="收縮壓"
                stroke="#ef4444"
                dot={false}
                connectNulls
              />
              <Line
                type="monotone"
                dataKey="bpDiastolic"
                name="舒張壓"
                stroke="#f97316"
                dot={false}
                connectNulls
              />
            </LineChart>
          ) : activeTab === "weight" ? (
            <LineChart data={data} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="date" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey="weightKg"
                name="體重 (kg)"
                stroke="#3b82f6"
                dot={false}
                connectNulls
              />
            </LineChart>
          ) : activeTab === "heart" ? (
            <LineChart data={data} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="date" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey="heartRateBpm"
                name="心跳 (bpm)"
                stroke="#ec4899"
                dot={false}
                connectNulls
              />
            </LineChart>
          ) : (
            <LineChart data={data} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="date" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey="bloodSugarMgdl"
                name="血糖 (mg/dL)"
                stroke="#10b981"
                dot={false}
                connectNulls
              />
            </LineChart>
          )}
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
