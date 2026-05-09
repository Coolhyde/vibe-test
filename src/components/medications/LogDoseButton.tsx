"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { CheckCircle2 } from "lucide-react";
import { useRouter } from "next/navigation";

export function LogDoseButton({ medicationId }: { medicationId: number }) {
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const router = useRouter();

  const logDose = async () => {
    setLoading(true);
    try {
      await fetch(`/api/medications/${medicationId}/dose`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ taken: true }),
      });
      setDone(true);
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      size="sm"
      variant={done ? "secondary" : "outline"}
      onClick={logDose}
      disabled={loading || done}
    >
      <CheckCircle2 className="h-4 w-4 mr-1" />
      {done ? "已記錄服藥" : loading ? "記錄中..." : "記錄今日服藥"}
    </Button>
  );
}
