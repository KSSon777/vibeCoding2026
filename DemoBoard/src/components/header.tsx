import Link from "next/link";
import { logout } from "@/actions/auth";
import { Button } from "@/components/ui/button";
import { getCurrentUser } from "@/lib/auth";

export async function Header() {
  const user = await getCurrentUser();

  return (
    <header className="border-b">
      <div className="mx-auto flex h-14 w-full max-w-4xl items-center justify-between px-4">
        <Link href="/" className="text-lg font-bold">
          DemoBoard
        </Link>
        {user && (
          <form action={logout} className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground">{user.username}님</span>
            <Button type="submit" variant="outline" size="sm">
              로그아웃
            </Button>
          </form>
        )}
      </div>
    </header>
  );
}
