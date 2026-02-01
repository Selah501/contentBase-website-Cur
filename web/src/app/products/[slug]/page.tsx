import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/server/prisma";
import { getProductBySlug, listContentRelatedToProduct } from "@/lib/server/catalog";
import { ProductPurchaseBox } from "@/components/products/ProductPurchaseBox";
import { ReviewsSection } from "@/components/social/ReviewsSection";
import { QnaSection } from "@/components/social/QnaSection";

export async function generateStaticParams() {
  const rows = await prisma.product.findMany({ select: { slug: true } });
  return rows.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const item = await getProductBySlug(slug);
  if (!item) return {};

  const baseTitle = `${item.title} | Vibe Coding`;
  const description = item.summary;

  return {
    title: baseTitle,
    description,
    alternates: { canonical: `/products/${item.slug}` },
    twitter: {
      card: "summary",
      title: baseTitle,
      description,
      images: ["/globe.svg"],
    },
    openGraph: {
      title: baseTitle,
      description,
      type: "website",
      url: `/products/${item.slug}`,
      siteName: "Vibe Coding",
      images: [{ url: "/globe.svg" }],
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const item = await getProductBySlug(slug);
  if (!item) return notFound();

  const relatedContents = await listContentRelatedToProduct(item.slug);

  return (
    <main className="container-app py-10">
      <div className="flex flex-col gap-2">
        <p className="text-xs text-muted-foreground">
          {item.kind}
          {item.badge ? ` · ${item.badge}` : ""} · {item.ratingAvg.toFixed(1)} ·{" "}
          {item.ratingCount}개 리뷰
        </p>
        <h1 className="text-2xl font-semibold tracking-tight">{item.title}</h1>
        <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
          {item.summary}
        </p>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-12">
        <section className="md:col-span-8">
          <div className="rounded-3xl border border-border bg-card p-6">
            <h2 className="text-base font-semibold">제품 상세(임시 화면)</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              이미지/옵션/리뷰/Q&A/배송/결제는 다음 단계에서 붙입니다. 지금은
              “설명→구매 행동” 흐름을 먼저 만듭니다.
            </p>

            <div className="mt-6 rounded-2xl bg-muted p-4">
              <div className="text-xs text-muted-foreground">사용 가이드</div>
              <div className="mt-1 text-sm font-semibold">
                3단계: 다운로드 → 템플릿 적용 → 오늘 10분 기록
              </div>
            </div>
          </div>

          {relatedContents.length ? (
            <section className="mt-4 rounded-3xl border border-border bg-card p-6">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <h2 className="text-base font-semibold">이 제품으로 실행하는 콘텐츠</h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    구매 전에, “어떻게 쓰는지”를 먼저 보고 결정하세요.
                  </p>
                </div>
                <Link
                  href="/content"
                  className="focus-visible:focus-ring rounded-full border border-border bg-background px-3 py-2 text-xs font-semibold hover:bg-muted"
                >
                  콘텐츠 더 보기
                </Link>
              </div>

              <div className="mt-5 grid gap-3 md:grid-cols-2">
                {relatedContents.slice(0, 4).map((c) => (
                  <Link
                    key={c.slug}
                    href={`/content/${c.slug}`}
                    className="focus-visible:focus-ring rounded-3xl border border-border bg-background p-5 hover:bg-muted"
                  >
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span className="rounded-full bg-card px-2 py-1">
                        {c.kind} · {c.level}
                      </span>
                      <span>
                        {c.ratingAvg.toFixed(1)} · {c.ratingCount}개
                      </span>
                    </div>
                    <div className="mt-3 text-sm font-semibold">{c.title}</div>
                    <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">
                      {c.summary}
                    </p>
                    <div className="mt-4 text-sm font-semibold text-muted-foreground">
                      먼저 보기 →
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          ) : null}

          <div className="mt-4 grid gap-4">
            <ReviewsSection
              targetType="product"
              targetSlug={item.slug}
              title={item.title}
            />
            <QnaSection
              targetType="product"
              targetSlug={item.slug}
              title={item.title}
            />
          </div>
        </section>

        <aside className="md:col-span-4">
          <ProductPurchaseBox product={item} />

            <div className="mt-6 border-t border-border/70 pt-5">
              <div className="text-xs text-muted-foreground">추천 콘텐츠</div>
              <Link
                href="/content/fbm-for-busy-people"
                className="focus-visible:focus-ring mt-2 block rounded-2xl border border-border bg-background p-4 hover:bg-muted"
              >
                <div className="text-sm font-semibold">
                  바쁜 사람을 위한 행동 설계(FBM)
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  구매 전에 ‘왜 이게 도움이 되는지’를 60분에 정리
                </p>
              </Link>
            </div>
        </aside>
      </div>
    </main>
  );
}

