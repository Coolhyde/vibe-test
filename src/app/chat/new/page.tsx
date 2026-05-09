"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function NewChatRedirect() {
  const router = useRouter();

  useEffect(() => {
    fetch("/api/chat/sessions", { method: "POST" })
      .then((r) => r.json())
      .then((s) => router.replace(`/chat/${s.id}`));
  }, [router]);

  return (
    <div className="flex items-center justify-center min-h-64">
      <p className="text-gray-500">開啟新問診...</p>
    </div>
  );
}
