import Link from "next/link";
import { ActivityChart } from "@/components/activity-chart";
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
import {
  getBoardStats,
  getDailyPostCounts,
  listPopularPosts,
  listPosts,
} from "@/lib/posts";

const panel = "rounded-3xl bg-card ring-1 ring-border";
const number = (value: number) => value.toLocaleString("ko-KR");

export default async function BoardPage({ searchParams }: PageProps<"/">) {
  const user = await requireUser();

  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q.trim() : "";
  const mine = params.mine === "1";
  const requested = Math.trunc(Number(params.page)) || 1;
  const [{ posts, total, totalPages, page }, stats, popular, daily] = await Promise.all([
    listPosts(query, requested, mine ? user.id : undefined),
    getBoardStats(user.id),
    listPopularPosts(),
    getDailyPostCounts(),
  ]);

  const pageHref = (target: number) => ({
    pathname: "/",
    query: { ...(mine && { mine: "1" }), ...(query && { q: query }), page: target },
  });
  const pageButton = buttonVariants({
    variant: "outline",
    size: "sm",
    className: "rounded-full",
  });

  const tiles = [
    { label: "내 글", value: stats.mine, mark: "bg-brand-green" },
    { label: "댓글", value: stats.comments, mark: "bg-brand-orange" },
    { label: "회원", value: stats.members, mark: "bg-brand-yellow" },
    { label: "누적 조회", value: stats.views, mark: "bg-white" },
  ];

  return (
    <div className="grid grid-cols-1 gap-3">
      <div className={`${panel} grid gap-4 p-4 lg:grid-cols-[2fr_3fr]`}>
        <section className="flex flex-col justify-between gap-5 p-1">
          <h1 className="text-lg font-semibold">게시판 현황</h1>
          <div>
            <p className="text-sm text-muted-foreground">전체 게시글</p>
            <p className="mt-1 flex items-center gap-3">
              <span className="text-4xl font-semibold">{number(stats.posts)}</span>
              <span className="rounded-full bg-brand-green px-2.5 py-0.5 text-xs font-semibold text-black">
                오늘 +{number(stats.today)}
              </span>
            </p>
          </div>
          <dl className="grid grid-cols-2 gap-2">
            {tiles.map((tile) => (
              <div key={tile.label} className="rounded-2xl bg-muted p-3">
                <dt className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span aria-hidden className={`h-3 w-0.5 rounded-full ${tile.mark}`} />
                  {tile.label}
                </dt>
                <dd className="mt-1 text-xl font-semibold">{number(tile.value)}</dd>
              </div>
            ))}
          </dl>
        </section>
        <ActivityChart data={daily} />
      </div>

      {popular.length > 0 && (
        <section className={`${panel} flex flex-col gap-3 p-4 md:flex-row md:items-center`}>
          <h2 className="shrink-0 text-sm text-muted-foreground">인기글</h2>
          <ol className="grid flex-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {popular.map((post, index) => (
              <li key={post.id} className="min-w-0">
                <Link
                  href={`/posts/${post.id}`}
                  className="flex items-center gap-3 rounded-2xl p-2 hover:bg-accent"
                >
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white font-bold text-black">
                    {index + 1}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium">{post.title}</span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {post.author} · 조회 {number(post.views)}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </section>
      )}

      <section className={`${panel} grid gap-3 p-4`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-semibold">
            {mine ? "내 글" : "전체 글"}
            <span className="ml-2 text-sm font-normal text-muted-foreground">{number(total)}건</span>
          </h2>
          <div className="flex flex-wrap gap-2">
            <form action="/" className="flex gap-2">
              {mine && <input type="hidden" name="mine" value="1" />}
              <Input
                key={`${mine}-${query}`}
                name="q"
                defaultValue={query}
                placeholder="제목, 내용 검색"
                aria-label="검색어"
                className="w-48 rounded-full px-4"
              />
              <Button type="submit" variant="outline" className="rounded-full">
                검색
              </Button>
            </form>
            <Link href="/posts/new" className={buttonVariants({ className: "rounded-full px-4" })}>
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
                  {query
                    ? "검색 결과가 없습니다."
                    : mine
                      ? "아직 작성한 글이 없습니다."
                      : "첫 번째 글을 작성해 보세요."}
                </TableCell>
              </TableRow>
            )}
            {posts.map((post) => (
              <TableRow key={post.id}>
                <TableCell className="text-muted-foreground">{post.id}</TableCell>
                <TableCell className="max-w-0 truncate">
                  <Link href={`/posts/${post.id}`} className="font-medium hover:underline">
                    {post.title}
                  </Link>
                  {post.comment_count > 0 && (
                    <span className="ml-2 rounded-full bg-muted px-2 py-0.5 text-xs text-brand-green">
                      {post.comment_count}
                    </span>
                  )}
                </TableCell>
                <TableCell>{post.author}</TableCell>
                <TableCell className="hidden text-muted-foreground sm:table-cell">
                  {formatDate(post.created_at)}
                </TableCell>
                <TableCell className="text-right tabular-nums">{number(post.views)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        {totalPages > 1 && (
          <nav className="flex items-center justify-center gap-3" aria-label="페이지">
            {page > 1 && (
              <Link href={pageHref(page - 1)} className={pageButton}>
                이전
              </Link>
            )}
            <span className="text-sm text-muted-foreground">
              {page} / {totalPages}
            </span>
            {page < totalPages && (
              <Link href={pageHref(page + 1)} className={pageButton}>
                다음
              </Link>
            )}
          </nav>
        )}
      </section>
    </div>
  );
}
