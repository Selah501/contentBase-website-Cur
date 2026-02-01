import Link from "next/link";
import { listProducts } from "@/lib/server/catalog";

export const metadata = {
  title: "제품 | Vibe Coding",
  description: "굿즈·디지털 플래너 등 성장/생산성 제품을 둘러보세요.",
};

export default async function ProductsIndexPage() {
  const products = await listProducts();
  return (
    <main className="container-app py-10">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold tracking-tight">제품</h1>
        <p className="text-sm text-muted-foreground">
          이제 DB 기반으로 조회됩니다.
        </p>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {products.map((p) => (
          <Link
            key={p.slug}
            href={`/products/${p.slug}`}
            className="focus-visible:focus-ring group rounded-3xl border border-border bg-card p-5 hover:bg-muted"
          >
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span className="rounded-full bg-background px-2 py-1">
                {p.kind}
              </span>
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
            <p className="mt-2 line-clamp-3 text-sm leading-6 text-muted-foreground">
              {p.summary}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {p.tags.slice(0, 4).map((t) => (
                <span
                  key={t}
                  className="rounded-full border border-border bg-background px-2 py-1 text-xs text-muted-foreground"
                >
                  {t}
                </span>
              ))}
            </div>
            <div className="mt-4 flex items-center justify-between">
              <div className="text-sm font-semibold">
                {p.priceKRW.toLocaleString("ko-KR")}원
              </div>
              <span className="text-sm font-semibold text-muted-foreground group-hover:text-foreground">
                자세히 보기 →
              </span>
            </div>
          </Link>
        ))}
      </div>
    </main>
  );
}

