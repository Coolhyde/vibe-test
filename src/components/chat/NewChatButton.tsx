"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

export function NewChatButton() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const start = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/chat/sessions", { method: "POST" });
      const session = await res.json();
      router.push(`/chat/${session.id}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button onClick={start} disabled={loading}>
      <Plus className="h-4 w-4 mr-1" />
      {loading ? "開啟中..." : "新增問診"}
    </Button>
  );
}
