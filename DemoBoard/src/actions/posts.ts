"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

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

  const { lastInsertRowid } = getDb()
    .prepare("INSERT INTO posts (user_id, title, content) VALUES (?, ?, ?)")
    .run(user.id, post.title, post.content);

  revalidatePath("/");
  redirect(`/posts/${lastInsertRowid}`);
}

export async function updatePost(
  id: number,
  _: PostState,
  formData: FormData,
): Promise<PostState> {
  const user = await requireUser();
  const post = readPost(formData);
  if (post.error) return post;

  const { changes } = getDb()
    .prepare(
      `UPDATE posts
          SET title = ?, content = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now')
        WHERE id = ? AND user_id = ?`,
    )
    .run(post.title, post.content, id, user.id);
  if (changes === 0) return { ...post, error: "수정 권한이 없습니다." };

  revalidatePath("/");
  redirect(`/posts/${id}`);
}

export async function deletePost(id: number) {
  const user = await requireUser();
  getDb().prepare("DELETE FROM posts WHERE id = ? AND user_id = ?").run(id, user.id);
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

  const db = getDb();
  if (!db.prepare("SELECT 1 FROM posts WHERE id = ?").get(postId)) {
    return { content, error: "삭제된 게시글입니다." };
  }
  db.prepare("INSERT INTO comments (post_id, user_id, content) VALUES (?, ?, ?)").run(
    postId,
    user.id,
    content,
  );

  revalidatePath(`/posts/${postId}`);
  return {};
}

export async function deleteComment(postId: number, commentId: number) {
  const user = await requireUser();
  getDb()
    .prepare("DELETE FROM comments WHERE id = ? AND post_id = ? AND user_id = ?")
    .run(commentId, postId, user.id);
  revalidatePath(`/posts/${postId}`);
}
