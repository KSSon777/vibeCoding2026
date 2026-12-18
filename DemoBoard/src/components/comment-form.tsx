"use client";

import { useActionState } from "react";
import type { CommentState } from "@/actions/posts";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export function CommentForm({
  action,
}: {
  action: (state: CommentState, formData: FormData) => Promise<CommentState>;
}) {
  const [state, formAction, pending] = useActionState(action, {});

  return (
    <form action={formAction} className="grid gap-2">
      <Textarea
        name="content"
        aria-label="댓글"
        placeholder="댓글을 입력하세요."
        maxLength={1000}
        defaultValue={state.content}
        required
      />
      {state.error && (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      )}
      <Button type="submit" disabled={pending} className="justify-self-end">
        댓글 등록
      </Button>
    </form>
  );
}
