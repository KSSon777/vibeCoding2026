import "server-only";
import { isId, query } from "@/lib/db";

export const PAGE_SIZE = 10;

export type PostSummary = {
  id: number;
  title: string;
  author: string;
  views: number;
  created_at: Date;
  comment_count: number;
};

export type Post = {
  id: number;
  user_id: number;
  title: string;
  content: string;
  author: string;
  views: number;
  created_at: Date;
  updated_at: Date | null;
};

export type Comment = {
  id: number;
  user_id: number;
  author: string;
  content: string;
  created_at: Date;
};

export async function listPosts(search: string, page: number, authorId?: number) {
  // LIKE의 와일드카드 문자는 글자 그대로 검색한다.
  const like = `%${search.replace(/[\\%_]/g, "\\$&")}%`;
  const where = `WHERE (p.title ILIKE $1 OR p.content ILIKE $1)
    ${authorId === undefined ? "" : "AND p.user_id = $2"}`;
  const args: (string | number)[] = authorId === undefined ? [like] : [like, authorId];

  const [{ total }] = await query<{ total: number }>(
    `SELECT COUNT(*)::int AS total FROM posts p ${where}`,
    args,
  );
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const current = Math.min(Math.max(1, page), totalPages);

  const posts = await query<PostSummary>(
    `SELECT p.id, p.title, p.views, p.created_at, u.username AS author,
            (SELECT COUNT(*)::int FROM comments c WHERE c.post_id = p.id) AS comment_count
       FROM posts p JOIN users u ON u.id = p.user_id
       ${where}
      ORDER BY p.id DESC
      LIMIT $${args.length + 1} OFFSET $${args.length + 2}`,
    [...args, PAGE_SIZE, (current - 1) * PAGE_SIZE],
  );

  return { posts, total, totalPages, page: current };
}

export async function getPost(id: number): Promise<Post | undefined> {
  if (!isId(id)) return undefined;
  const [post] = await query<Post>(
    `SELECT p.*, u.username AS author
       FROM posts p JOIN users u ON u.id = p.user_id
      WHERE p.id = $1`,
    [id],
  );
  return post;
}

export async function increaseViews(id: number) {
  await query("UPDATE posts SET views = views + 1 WHERE id = $1", [id]);
}

export function listComments(postId: number) {
  return query<Comment>(
    `SELECT c.id, c.user_id, c.content, c.created_at, u.username AS author
       FROM comments c JOIN users u ON u.id = c.user_id
      WHERE c.post_id = $1
      ORDER BY c.id`,
    [postId],
  );
}

export async function getBoardStats(userId: number) {
  const [stats] = await query<{
    posts: number;
    today: number;
    mine: number;
    comments: number;
    members: number;
    views: number;
  }>(
    `SELECT (SELECT COUNT(*) FROM posts)::int AS posts,
            (SELECT COUNT(*) FROM posts
              WHERE (created_at AT TIME ZONE 'Asia/Seoul')::date
                  = (now() AT TIME ZONE 'Asia/Seoul')::date)::int AS today,
            (SELECT COUNT(*) FROM posts WHERE user_id = $1)::int AS mine,
            (SELECT COUNT(*) FROM comments)::int AS comments,
            (SELECT COUNT(*) FROM users)::int AS members,
            (SELECT COALESCE(SUM(views), 0) FROM posts)::int AS views`,
    [userId],
  );
  return stats;
}

// 한국 시간 기준으로 오늘까지의 날짜별 글 수. 글이 없는 날은 0으로 채운다.
export function getDailyPostCounts(days = 14) {
  return query<{ day: string; count: number }>(
    `WITH d AS (
       SELECT (now() AT TIME ZONE 'Asia/Seoul')::date - n AS day
         FROM generate_series(0, $1::int - 1) AS n
     )
     SELECT to_char(d.day, 'YYYY-MM-DD') AS day, COUNT(p.id)::int AS count
       FROM d LEFT JOIN posts p ON (p.created_at AT TIME ZONE 'Asia/Seoul')::date = d.day
      GROUP BY d.day
      ORDER BY d.day`,
    [days],
  );
}

export function listPopularPosts(limit = 4) {
  return query<{ id: number; title: string; views: number; author: string }>(
    `SELECT p.id, p.title, p.views, u.username AS author
       FROM posts p JOIN users u ON u.id = p.user_id
      ORDER BY p.views DESC, p.id DESC
      LIMIT $1`,
    [limit],
  );
}
