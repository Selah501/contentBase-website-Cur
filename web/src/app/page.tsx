import Link from "next/link";
import { listContent, listProducts } from "@/lib/server/catalog";

export default async function Home() {
  const [featuredContent, featuredProducts] = await Promise.all([
    listContent().then((x) => x.slice(0, 3)),
    listProducts().then((x) => x.slice(0, 3)),
  ]);
  return (
    <main>
      {/* Hero: Motivation (Hope/Pleasure) + Trigger (Facilitator) */}
      <section className="border-b border-border/70 bg-background">
        <div className="container-app py-14 md:py-20">
          <div className="grid gap-10 md:grid-cols-12 md:items-center">
            <div className="md:col-span-7">
              <p className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
                FBM 기반 설계 · 작은 행동을 쉽게, 꾸준히
              </p>
              <h1 className="mt-4 text-3xl font-semibold leading-tight tracking-tight md:text-5xl">
                콘텐츠로 배우고, 제품으로 바로 실행하는
                <br className="hidden md:block" /> 성장·생산성 플랫폼
              </h1>
              <p className="mt-4 max-w-xl text-base leading-7 text-muted-foreground md:text-lg">
                “무엇을 할지”보다 “어떻게 시작할지”가 중요해요. 학습(콘텐츠) →
                실행(플래너/키트) → 공유(커뮤니티) 흐름으로 습관을 설계합니다.
              </p>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/content"
                  className="focus-visible:focus-ring inline-flex h-11 items-center justify-center rounded-full bg-foreground px-5 text-sm font-semibold text-background hover:opacity-90"
                >
                  오늘의 콘텐츠 시작하기
                </Link>
                <Link
                  href="/products"
                  className="focus-visible:focus-ring inline-flex h-11 items-center justify-center rounded-full border border-border bg-card px-5 text-sm font-semibold hover:bg-muted"
                >
                  실행 제품 둘러보기
                </Link>
              </div>

              {/* Social proof + gentle urgency (Hope/Fear, subtle) */}
              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-border bg-card p-4">
                  <div className="text-xs text-muted-foreground">이번 주</div>
                  <div className="mt-1 text-sm font-semibold">
                    “7일 스타터” 완주 1,284명
                  </div>
                </div>
                <div className="rounded-2xl border border-border bg-card p-4">
                  <div className="text-xs text-muted-foreground">만족도</div>
                  <div className="mt-1 text-sm font-semibold">
                    평균 4.7/5.0 리뷰 기반
                  </div>
                </div>
                <div className="rounded-2xl border border-border bg-card p-4">
                  <div className="text-xs text-muted-foreground">추천 루트</div>
                  <div className="mt-1 text-sm font-semibold">
                    배우기 → 실행 → 공유
                  </div>
                </div>
              </div>
            </div>

            <div className="md:col-span-5">
              <div className="rounded-3xl border border-border bg-card p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs text-muted-foreground">
                      오늘의 목표
                    </div>
                    <div className="mt-1 text-base font-semibold">
                      10분 시작, 1개 완료
                    </div>
                  </div>
                  <span className="rounded-full bg-muted px-3 py-1 text-xs font-semibold">
                    배지 예고
                  </span>
                </div>
                <div className="mt-4 rounded-2xl bg-muted p-4">
                  <div className="text-xs text-muted-foreground">
                    완료하면 받을 보상
                  </div>
                  <div className="mt-1 text-sm font-semibold">
                    “첫 실행” 배지 + 포인트 50
                  </div>
                  <p className="mt-2 text-xs text-muted-foreground">
                    (지금은 UI만 제공 · 이후 계정/포인트 시스템으로 확장)
                  </p>
                </div>
                <div className="mt-4 grid gap-3">
                  <Link
                    href="/content/fbm-for-busy-people"
                    className="focus-visible:focus-ring rounded-2xl border border-border bg-background p-4 hover:bg-muted"
                  >
                    <div className="text-xs text-muted-foreground">추천 강의</div>
                    <div className="mt-1 text-sm font-semibold">
                      바쁜 사람을 위한 행동 설계(FBM)
                    </div>
                  </Link>
                  <Link
                    href="/products/digital-planner-pro"
                    className="focus-visible:focus-ring rounded-2xl border border-border bg-background p-4 hover:bg-muted"
                  >
                    <div className="text-xs text-muted-foreground">추천 제품</div>
                    <div className="mt-1 text-sm font-semibold">
                      디지털 플래너 Pro (2026)
                    </div>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured content */}
      <section className="bg-background">
        <div className="container-app py-12">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold tracking-tight">
                지금 바로 시작할 콘텐츠
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                복잡한 설명 대신, “다음 행동”이 보이게 구성했어요.
              </p>
            </div>
            <Link
              href="/content"
              className="focus-visible:focus-ring rounded-full border border-border bg-card px-4 py-2 text-sm font-semibold hover:bg-muted"
            >
              전체 보기
            </Link>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {featuredContent.map((c) => (
              <Link
                key={c.slug}
                href={`/content/${c.slug}`}
                className="focus-visible:focus-ring group rounded-3xl border border-border bg-card p-5 hover:bg-muted"
              >
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span className="rounded-full bg-background px-2 py-1">
                    {c.kind}
                  </span>
                  <span>
                    {c.ratingAvg.toFixed(1)} · {c.ratingCount}개
                  </span>
                </div>
                <div className="mt-3 text-base font-semibold tracking-tight">
                  {c.title}
                </div>
                <p className="mt-2 line-clamp-3 text-sm leading-6 text-muted-foreground">
                  {c.summary}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {c.tags.slice(0, 3).map((t) => (
                    <span
                      key={t}
                      className="rounded-full border border-border bg-background px-2 py-1 text-xs text-muted-foreground"
                    >
                      {t}
                    </span>
                  ))}
                </div>
                <div className="mt-4 text-sm font-semibold">
                  <span className="text-muted-foreground group-hover:text-foreground">
                    자세히 보기 →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured products */}
      <section className="border-t border-border/70 bg-background">
        <div className="container-app py-12">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold tracking-tight">
                학습을 실행으로 바꾸는 제품
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                ‘촉진제’가 있으면 시작이 쉬워집니다.
              </p>
            </div>
            <Link
              href="/products"
              className="focus-visible:focus-ring rounded-full border border-border bg-card px-4 py-2 text-sm font-semibold hover:bg-muted"
            >
              전체 보기
            </Link>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {featuredProducts.map((p) => (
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
                  {p.tags.slice(0, 3).map((t) => (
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
        </div>
      </section>
    </main>
  );
}
