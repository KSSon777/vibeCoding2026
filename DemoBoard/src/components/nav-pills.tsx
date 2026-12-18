"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";

const items = [
  { href: "/", label: "게시판" },
  { href: "/?mine=1", label: "내 글" },
  { href: "/posts/new", label: "글쓰기" },
];

export function NavPills() {
  const pathname = usePathname();
  const mine = useSearchParams().get("mine") === "1";
  const active = pathname === "/posts/new" ? "/posts/new" : mine ? "/?mine=1" : "/";

  return (
    <nav aria-label="주 메뉴" className="flex gap-1 rounded-full bg-card p-1 ring-1 ring-border">
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={active === item.href ? "page" : undefined}
          className={cn(
            "rounded-full px-4 py-1.5 text-sm whitespace-nowrap transition-colors",
            active === item.href
              ? "bg-primary font-semibold text-primary-foreground"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
