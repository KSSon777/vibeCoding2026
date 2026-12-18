import { notFound } from "next/navigation";
import { updatePost } from "@/actions/posts";
import { PostForm } from "@/components/post-form";
import { requireUser } from "@/lib/auth";
import { getPost } from "@/lib/posts";

export default async function EditPostPage({ params }: PageProps<"/posts/[id]/edit">) {
  const user = await requireUser();
  const id = Number((await params).id);
  const post = await getPost(id);
  if (!post || post.user_id !== user.id) notFound();

  return (
    <div className="mx-auto grid max-w-4xl gap-4 rounded-3xl bg-card p-6 ring-1 ring-border">
      <h1 className="text-2xl font-bold">글 수정</h1>
      <PostForm
        action={updatePost.bind(null, id)}
        initial={{ title: post.title, content: post.content }}
        submitLabel="수정 완료"
        cancelHref={`/posts/${id}`}
      />
    </div>
  );
}
