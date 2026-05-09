import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { format, formatDistanceToNow, parseISO } from "date-fns";
import { zhTW } from "date-fns/locale";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: string | Date): string {
  const d = typeof date === "string" ? parseISO(date) : date;
  return format(d, "yyyy/MM/dd", { locale: zhTW });
}

export function formatDateTime(date: string | Date): string {
  const d = typeof date === "string" ? parseISO(date) : date;
  return format(d, "yyyy/MM/dd HH:mm", { locale: zhTW });
}

export function formatRelative(date: string | Date): string {
  const d = typeof date === "string" ? parseISO(date) : date;
  return formatDistanceToNow(d, { addSuffix: true, locale: zhTW });
}

export function bpCategory(systolic: number, diastolic: number): { label: string; color: string } {
  if (systolic < 120 && diastolic < 80) return { label: "正常", color: "text-green-600" };
  if (systolic < 130 && diastolic < 80) return { label: "偏高前期", color: "text-yellow-600" };
  if (systolic < 140 || diastolic < 90) return { label: "高血壓第一期", color: "text-orange-600" };
  return { label: "高血壓第二期", color: "text-red-600" };
}

export function bmiCategory(bmi: number): { label: string; color: string } {
  if (bmi < 18.5) return { label: "體重過輕", color: "text-blue-600" };
  if (bmi < 24) return { label: "正常", color: "text-green-600" };
  if (bmi < 27) return { label: "過重", color: "text-yellow-600" };
  return { label: "肥胖", color: "text-red-600" };
}

export function severityColor(severity: number): string {
  if (severity <= 3) return "text-green-600";
  if (severity <= 6) return "text-yellow-600";
  return "text-red-600";
}

export function severityLabel(severity: number): string {
  if (severity <= 3) return "輕微";
  if (severity <= 6) return "中等";
  if (severity <= 8) return "嚴重";
  return "非常嚴重";
}
