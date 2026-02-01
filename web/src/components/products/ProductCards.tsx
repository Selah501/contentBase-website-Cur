import Link from "next/link";
import type { Product } from "@/lib/types";

export function ProductCards({
  products,
  ctaLabel = "자세히 보기",
}: {
  products: Product[];
  ctaLabel?: string;
}) {
  return (
    <div className="grid gap-3 md:grid-cols-3">
      {products.map((p) => (
        <Link
          key={p.slug}
          href={`/products/${p.slug}`}
          className="focus-visible:focus-ring group rounded-3xl border border-border bg-background p-5 hover:bg-muted"
        >
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span className="rounded-full bg-card px-2 py-1">{p.kind}</span>
            <span>
              {p.ratingAvg.toFixed(1)} · {p.ratingCount}개
            </span>
          </div>
          <div className="mt-3 flex items-start justify-between gap-3">
            <div className="text-base font-semibold tracking-tight">
              {p.title}
            </div>
            {p.badge ? (
              <span className="shrink-0 rounded-full bg-foreground px-2 py-1 text-[11px] font-semibold text-background">
                {p.badge}
              </span>
            ) : null}
          </div>
          <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted-foreground">
            {p.summary}
          </p>
          <div className="mt-4 flex items-center justify-between">
            <div className="text-sm font-semibold">
              {p.priceKRW.toLocaleString("ko-KR")}원
            </div>
            <span className="text-sm font-semibold text-muted-foreground group-hover:text-foreground">
              {ctaLabel} →
            </span>
          </div>
        </Link>
      ))}
    </div>
  );
}

