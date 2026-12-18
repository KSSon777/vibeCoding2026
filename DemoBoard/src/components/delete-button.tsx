"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";

// 첫 번째 클릭은 확인 상태로 바꾸고, 두 번째 클릭에서 삭제한다.
export function DeleteButton({ action }: { action: () => Promise<void> }) {
  const [confirming, setConfirming] = useState(false);
  const [pending, startTransition] = useTransition();

  if (!confirming) {
    return (
      <Button variant="ghost" size="sm" onClick={() => setConfirming(true)}>
        삭제
      </Button>
    );
  }

  return (
    <span className="inline-flex gap-1">
      <Button
        variant="destructive"
        size="sm"
        disabled={pending}
        onClick={() => startTransition(action)}
      >
        정말 삭제
      </Button>
      <Button variant="ghost" size="sm" onClick={() => setConfirming(false)}>
        취소
      </Button>
    </span>
  );
}
