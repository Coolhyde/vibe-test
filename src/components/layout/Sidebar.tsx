"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  Activity,
  Heart,
  Pill,
  Leaf,
  FileText,
  BarChart3,
  MessageCircle,
  LayoutDashboard,
} from "lucide-react";

const navItems = [
  { href: "/", label: "總覽", icon: LayoutDashboard },
  { href: "/vitals", label: "生理指標", icon: Activity },
  { href: "/symptoms", label: "症狀記錄", icon: Heart },
  { href: "/medications", label: "藥物管理", icon: Pill },
  { href: "/lifestyle", label: "生活習慣", icon: Leaf },
  { href: "/reports", label: "醫療報告", icon: FileText },
  { href: "/analysis", label: "AI 分析", icon: BarChart3 },
  { href: "/chat", label: "AI 問診", icon: MessageCircle },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-gray-900 text-white">
      <div className="flex h-16 items-center px-6 border-b border-gray-700">
        <Heart className="mr-2 h-6 w-6 text-red-400" />
        <span className="font-bold text-lg">健康追蹤</span>
      </div>
      <nav className="flex-1 overflow-y-auto py-4 px-3">
        <ul className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-blue-600 text-white"
                      : "text-gray-400 hover:bg-gray-800 hover:text-white"
                  )}
                >
                  <Icon className="h-5 w-5 flex-shrink-0" />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="p-4 border-t border-gray-700">
        <p className="text-xs text-gray-500 text-center">個人健康追蹤系統</p>
      </div>
    </aside>
  );
}
