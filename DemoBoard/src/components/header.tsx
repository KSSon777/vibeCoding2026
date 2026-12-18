import Link from "next/link";
import { Suspense } from "react";
import { logout } from "@/actions/auth";
import { NavPills } from "@/components/nav-pills";
import { Button } from "@/components/ui/button";
import { getCurrentUser } from "@/lib/auth";

export async function Header() {
  const user = await getCurrentUser();

  return (
    <header className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-3 px-4 py-4">
      <Link
        href="/"
        className="flex items-center gap-2 rounded-full bg-card px-4 py-2 font-bold ring-1 ring-border"
      >
        <span aria-hidden className="flex gap-0.5">
          <span className="h-3.5 w-1 -skew-x-12 rounded-sm bg-brand-green" />
          <span className="h-3.5 w-1 -skew-x-12 rounded-sm bg-brand-yellow" />
        </span>
        DemoBoard
      </Link>
      {user && (
        <>
          <Suspense>
            <NavPills />
          </Suspense>
          <form action={logout} className="ml-auto flex items-center gap-2">
            <span
              aria-hidden
              className="flex size-9 items-center justify-center rounded-full bg-brand-yellow font-bold text-black uppercase"
            >
              {user.username.slice(0, 1)}
            </span>
            <span className="text-sm text-muted-foreground">{user.username}님</span>
            <Button type="submit" variant="outline" size="sm" className="rounded-full">
              로그아웃
            </Button>
          </form>
        </>
      )}
    </header>
  );
}
