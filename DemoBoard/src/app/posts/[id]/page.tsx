import Link from "next/link";
import { notFound } from "next/navigation";
import { createComment, deleteComment, deletePost } from "@/actions/posts";
import { CommentForm } from "@/components/comment-form";
import { DeleteButton } from "@/components/delete-button";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { requireUser } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { getPost, increaseViews, listComments } from "@/lib/posts";

export default async function PostPage({ params }: PageProps<"/posts/[id]">) {
  const user = await requireUser();
  const id = Number((await params).id);
  const post = await getPost(id);
  if (!post) notFound();

  // 본인 글은 조회수에 포함하지 않는다.
  let views = post.views;
  if (post.user_id !== user.id) {
    await increaseViews(id);
    views += 1;
  }
  const comments = await listComments(id);

  return (
    <div className="mx-auto grid max-w-4xl grid-cols-1 gap-3">
      <Card className="rounded-3xl py-6">
        <CardHeader>
          <CardTitle className="text-2xl break-words">{post.title}</CardTitle>
          <CardDescription>
            {post.author} · {formatDate(post.created_at)} · 조회 {views}
            {post.updated_at && ` · 수정 ${formatDate(post.updated_at)}`}
          </CardDescription>
        </CardHeader>
        <CardContent className="min-h-40 whitespace-pre-wrap break-words">
          {post.content}
        </CardContent>
      </Card>

      <div className="flex justify-between">
        <Link href="/" className={buttonVariants({ variant: "outline", size: "sm" })}>
          목록
        </Link>
        {post.user_id === user.id && (
          <div className="flex gap-1">
            <Link
              href={`/posts/${id}/edit`}
              className={buttonVariants({ variant: "ghost", size: "sm" })}
            >
              수정
            </Link>
            <DeleteButton action={deletePost.bind(null, id)} />
          </div>
        )}
      </div>

      <section className="grid gap-3 rounded-3xl bg-card p-5 ring-1 ring-border">
        <h2 className="font-semibold">댓글 {comments.length}</h2>
        <ul className="divide-y">
          {comments.map((comment) => (
            <li key={comment.id} className="py-3">
              <div className="flex min-h-7 items-center justify-between gap-2">
                <p className="text-sm">
                  <span className="font-medium">{comment.author}</span>
                  <span className="ml-2 text-muted-foreground">
                    {formatDate(comment.created_at)}
                  </span>
                </p>
                {comment.user_id === user.id && (
                  <DeleteButton action={deleteComment.bind(null, id, comment.id)} />
                )}
              </div>
              <p className="whitespace-pre-wrap break-words text-sm">{comment.content}</p>
            </li>
          ))}
        </ul>
        <CommentForm action={createComment.bind(null, id)} />
      </section>
    </div>
  );
}
