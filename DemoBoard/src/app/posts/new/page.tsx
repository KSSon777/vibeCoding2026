import { createPost } from "@/actions/posts";
import { PostForm } from "@/components/post-form";
import { requireUser } from "@/lib/auth";

export default async function NewPostPage() {
  await requireUser();

  return (
    <div className="mx-auto grid max-w-4xl gap-4 rounded-3xl bg-card p-6 ring-1 ring-border">
      <h1 className="text-2xl font-bold">글쓰기</h1>
      <PostForm action={createPost} submitLabel="등록" cancelHref="/" />
    </div>
  );
}
