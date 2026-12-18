import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { requireUser } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { listPosts } from "@/lib/posts";

export default async function BoardPage({ searchParams }: PageProps<"/">) {
  await requireUser();

  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q.trim() : "";
  const requested = Math.trunc(Number(params.page)) || 1;
  const { posts, total, totalPages, page } = listPosts(query, requested);

  const pageHref = (target: number) => ({
    pathname: "/",
    query: { ...(query && { q: query }), page: target },
  });
  const outline = buttonVariants({ variant: "outline", size: "sm" });

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">게시판</h1>
          <p className="text-sm text-muted-foreground">전체 {total}건</p>
        </div>
        <div className="flex gap-2">
          <form action="/" className="flex gap-2">
            <Input
              key={query}
              name="q"
              defaultValue={query}
              placeholder="제목, 내용 검색"
              aria-label="검색어"
              className="w-48"
            />
            <Button type="submit" variant="outline">
              검색
            </Button>
          </form>
          <Link href="/posts/new" className={buttonVariants()}>
            글쓰기
          </Link>
        </div>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-16">번호</TableHead>
            <TableHead>제목</TableHead>
            <TableHead className="w-28">작성자</TableHead>
            <TableHead className="hidden w-44 sm:table-cell">작성일</TableHead>
            <TableHead className="w-16 text-right">조회</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {posts.length === 0 && (
            <TableRow>
              <TableCell colSpan={5} className="h-32 text-center text-muted-foreground">
                {query ? "검색 결과가 없습니다." : "첫 번째 글을 작성해 보세요."}
              </TableCell>
            </TableRow>
          )}
          {posts.map((post) => (
            <TableRow key={post.id}>
              <TableCell>{post.id}</TableCell>
              <TableCell className="max-w-0 truncate">
                <Link href={`/posts/${post.id}`} className="font-medium hover:underline">
                  {post.title}
                </Link>
                {post.comment_count > 0 && (
                  <span className="ml-1 text-muted-foreground">[{post.comment_count}]</span>
                )}
              </TableCell>
              <TableCell>{post.author}</TableCell>
              <TableCell className="hidden sm:table-cell">{formatDate(post.created_at)}</TableCell>
              <TableCell className="text-right">{post.views}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {totalPages > 1 && (
        <nav className="flex items-center justify-center gap-3" aria-label="페이지">
          {page > 1 && (
            <Link href={pageHref(page - 1)} className={outline}>
              이전
            </Link>
          )}
          <span className="text-sm text-muted-foreground">
            {page} / {totalPages}
          </span>
          {page < totalPages && (
            <Link href={pageHref(page + 1)} className={outline}>
              다음
            </Link>
          )}
        </nav>
      )}
    </div>
  );
}
