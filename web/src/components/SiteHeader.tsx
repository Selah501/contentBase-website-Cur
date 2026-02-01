import Link from "next/link";
import { CartButton } from "@/components/cart/CartButton";
import { AuthStatusButton } from "@/components/auth/AuthStatusButton";

const navItems = [
  { href: "/content", label: "콘텐츠" },
  { href: "/products", label: "제품" },
  { href: "/community", label: "커뮤니티" },
] as const;

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-border/70 bg-background/80 backdrop-blur">
      <div className="container-app">
        <div className="flex h-14 items-center justify-between">
          <Link href="/" className="focus-visible:focus-ring rounded-md">
            <span className="text-sm font-semibold tracking-tight">
              Vibe Coding
            </span>
          </Link>

          <nav className="hidden items-center gap-2 md:flex" aria-label="주요 메뉴">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="focus-visible:focus-ring rounded-md px-3 py-2 text-sm text-muted-foreground hover:text-foreground"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <CartButton />
            <Link
              href="/content"
              className="focus-visible:focus-ring hidden rounded-full border border-border bg-card px-3 py-2 text-sm font-medium hover:bg-muted md:inline-flex"
            >
              오늘의 추천 보기
            </Link>
            <AuthStatusButton />
          </div>
        </div>
      </div>
    </header>
  );
}

