import "server-only";
import { getDb } from "@/lib/db";

export const PAGE_SIZE = 10;

export type PostSummary = {
  id: number;
  title: string;
  author: string;
  views: number;
  created_at: string;
  comment_count: number;
};

export type Post = {
  id: number;
  user_id: number;
  title: string;
  content: string;
  author: string;
  views: number;
  created_at: string;
  updated_at: string | null;
};

export type Comment = {
  id: number;
  user_id: number;
  author: string;
  content: string;
  created_at: string;
};

export function listPosts(query: string, page: number) {
  const db = getDb();
  // LIKE의 와일드카드 문자는 글자 그대로 검색한다.
  const like = `%${query.replace(/[\\%_]/g, "\\$&")}%`;
  const where = "WHERE p.title LIKE ? ESCAPE '\\' OR p.content LIKE ? ESCAPE '\\'";

  const total = Number(
    db.prepare(`SELECT COUNT(*) AS n FROM posts p ${where}`).get(like, like)!.n,
  );
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const current = Math.min(Math.max(1, page), totalPages);

  const posts = db
    .prepare(
      `SELECT p.id, p.title, p.views, p.created_at, u.username AS author,
              (SELECT COUNT(*) FROM comments c WHERE c.post_id = p.id) AS comment_count
         FROM posts p JOIN users u ON u.id = p.user_id
         ${where}
        ORDER BY p.id DESC
        LIMIT ? OFFSET ?`,
    )
    .all(like, like, PAGE_SIZE, (current - 1) * PAGE_SIZE) as unknown as PostSummary[];

  return { posts, total, totalPages, page: current };
}

export function getPost(id: number) {
  return getDb()
    .prepare(
      `SELECT p.*, u.username AS author
         FROM posts p JOIN users u ON u.id = p.user_id
        WHERE p.id = ?`,
    )
    .get(id) as unknown as Post | undefined;
}

export function increaseViews(id: number) {
  getDb().prepare("UPDATE posts SET views = views + 1 WHERE id = ?").run(id);
}

export function listComments(postId: number) {
  return getDb()
    .prepare(
      `SELECT c.id, c.user_id, c.content, c.created_at, u.username AS author
         FROM comments c JOIN users u ON u.id = c.user_id
        WHERE c.post_id = ?
        ORDER BY c.id`,
    )
    .all(postId) as unknown as Comment[];
}
