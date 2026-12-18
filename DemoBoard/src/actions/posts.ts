"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { isId, query } from "@/lib/db";

export type PostState = { error?: string; title?: string; content?: string };
export type CommentState = { error?: string; content?: string };

function readPost(formData: FormData) {
  const title = String(formData.get("title") ?? "").trim();
  const content = String(formData.get("content") ?? "").trim();
  let error: string | undefined;
  if (!title || !content) error = "제목과 내용을 모두 입력하세요.";
  else if (title.length > 100) error = "제목은 100자 이내로 입력하세요.";
  else if (content.length > 10000) error = "내용은 10,000자 이내로 입력하세요.";
  return { title, content, error };
}

export async function createPost(_: PostState, formData: FormData): Promise<PostState> {
  const user = await requireUser();
  const post = readPost(formData);
  if (post.error) return post;

  const [created] = await query<{ id: number }>(
    "INSERT INTO posts (user_id, title, content) VALUES ($1, $2, $3) RETURNING id",
    [user.id, post.title, post.content],
  );

  revalidatePath("/");
  redirect(`/posts/${created.id}`);
}

export async function updatePost(
  id: number,
  _: PostState,
  formData: FormData,
): Promise<PostState> {
  const user = await requireUser();
  const post = readPost(formData);
  if (post.error) return post;

  const updated = await query(
    `UPDATE posts SET title = $1, content = $2, updated_at = now()
      WHERE id = $3 AND user_id = $4 RETURNING id`,
    [post.title, post.content, id, user.id],
  );
  if (updated.length === 0) return { ...post, error: "수정 권한이 없습니다." };

  revalidatePath("/");
  redirect(`/posts/${id}`);
}

export async function deletePost(id: number) {
  const user = await requireUser();
  await query("DELETE FROM posts WHERE id = $1 AND user_id = $2", [id, user.id]);
  revalidatePath("/");
  redirect("/");
}

export async function createComment(
  postId: number,
  _: CommentState,
  formData: FormData,
): Promise<CommentState> {
  const user = await requireUser();
  const content = String(formData.get("content") ?? "").trim();
  if (!content) return { error: "댓글 내용을 입력하세요." };
  if (content.length > 1000) {
    return { content, error: "댓글은 1,000자 이내로 입력하세요." };
  }

  // 게시글이 있을 때만 댓글이 들어간다.
  const inserted = isId(postId)
    ? await query(
        `INSERT INTO comments (post_id, user_id, content)
         SELECT id, $2, $3 FROM posts WHERE id = $1 RETURNING id`,
        [postId, user.id, content],
      )
    : [];
  if (inserted.length === 0) return { content, error: "삭제된 게시글입니다." };

  revalidatePath(`/posts/${postId}`);
  return {};
}

export async function deleteComment(postId: number, commentId: number) {
  const user = await requireUser();
  await query("DELETE FROM comments WHERE id = $1 AND post_id = $2 AND user_id = $3", [
    commentId,
    postId,
    user.id,
  ]);
  revalidatePath(`/posts/${postId}`);
}
