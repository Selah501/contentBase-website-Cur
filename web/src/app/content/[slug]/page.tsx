import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/server/prisma";
import { getContentBySlug, getProductsBySlugs } from "@/lib/server/catalog";
import { Markdown } from "@/components/content/Markdown";
import { ProgressWidget } from "@/components/content/ProgressWidget";
import { BlogActions } from "@/components/blog/BlogActions";
import { BlogComments } from "@/components/blog/BlogComments";
import { ProductCards } from "@/components/products/ProductCards";
import { ReviewsSection } from "@/components/social/ReviewsSection";
import { QnaSection } from "@/components/social/QnaSection";

export async function generateStaticParams() {
  const rows = await prisma.content.findMany({ select: { slug: true } });
  return rows.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const item = await getContentBySlug(slug);
  if (!item) return {};

  const baseTitle = `${item.title} | Vibe Coding`;
  const description = item.summary;

  const isBlog = item.kind === "BLOG";
  return {
    title: baseTitle,
    description,
    alternates: {
      canonical: `/content/${item.slug}`,
    },
    twitter: {
      card: "summary",
      title: baseTitle,
      description,
      images: ["/globe.svg"],
    },
    openGraph: {
      title: baseTitle,
      description,
      type: isBlog ? "article" : "website",
      url: `/content/${item.slug}`,
      siteName: "Vibe Coding",
      images: [{ url: "/globe.svg" }],
      ...(isBlog && item.publishedAt
        ? { publishedTime: item.publishedAt }
        : {}),
    },
  };
}

export default async function ContentDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const item = await getContentBySlug(slug);
  if (!item) return notFound();

  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://127.0.0.1:3210").replace(/\/+$/, "");
  const canonicalUrl = `${siteUrl}/content/${item.slug}`;

  const relatedProducts = await getProductsBySlugs(item.relatedProductSlugs ?? []);

  const jsonLd =
    item.kind === "BLOG"
      ? {
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: item.title,
          description: item.summary,
          datePublished: item.publishedAt ?? undefined,
          mainEntityOfPage: {
            "@type": "WebPage",
            "@id": canonicalUrl,
          },
          url: canonicalUrl,
          publisher: {
            "@type": "Organization",
            name: "Vibe Coding",
          },
          author: item.instructor
            ? { "@type": "Organization", name: item.instructor }
            : undefined,
        }
      : null;

  return (
    <main className="container-app py-10">
      {jsonLd ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      ) : null}
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs text-muted-foreground">
            {item.kind} · {item.level}
            {item.minutes ? ` · ${item.minutes}분` : ""}
            {item.pages ? ` · ${item.pages}p` : ""}
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight">
            {item.title}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
            {item.summary}
          </p>
        </div>
        <div className="hidden md:block">
          <Link
            href="/products/digital-planner-pro"
            className="focus-visible:focus-ring inline-flex items-center justify-center rounded-full bg-foreground px-4 py-2 text-sm font-semibold text-background hover:opacity-90"
          >
            실행 제품 추천 보기
          </Link>
        </div>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-12">
        <section className="md:col-span-8">
          <div className="rounded-3xl border border-border bg-card p-6">
            <h2 className="text-base font-semibold">콘텐츠 뷰어</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              지금은 초기 버전이라 BLOG는 본문(마크다운), PDF/VOD는 뷰어 자리부터
              제공합니다. 다음 단계에서 실제 뷰어/DRM/진도 연동으로 확장합니다.
            </p>

            {item.kind === "BLOG" ? (
              <div className="mt-6">
                <Markdown source={item.bodyMarkdown ?? ""} />
              </div>
            ) : item.kind === "PDF" ? (
              <div className="mt-6 rounded-2xl border border-border bg-background p-5">
                <div className="text-xs text-muted-foreground">PDF 뷰어(예정)</div>
                <div className="mt-2 text-sm font-semibold">
                  {item.pages ?? 0}p · DRM/다운로드 제어는 다음 단계에서
                </div>
                <p className="mt-2 text-sm text-muted-foreground">
                  지금은 구조를 먼저 잡기 위해 placeholder를 보여줍니다.
                </p>
                <div className="mt-4 h-52 rounded-xl bg-muted" />
              </div>
            ) : (
              <div className="mt-6 rounded-2xl border border-border bg-background p-5">
                <div className="text-xs text-muted-foreground">VOD 플레이어(예정)</div>
                <div className="mt-2 text-sm font-semibold">
                  {item.minutes ?? 0}분 · 챕터/진도 추적은 다음 단계에서
                </div>
                <p className="mt-2 text-sm text-muted-foreground">
                  초기에는 플레이어 UI/진도 UX부터 정렬합니다.
                </p>
                <div className="mt-4 aspect-video rounded-xl bg-muted" />
              </div>
            )}
          </div>

          {item.kind === "BLOG" && relatedProducts.length ? (
            <section className="mt-4 rounded-3xl border border-border bg-card p-6">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <h2 className="text-base font-semibold">바로 실행하기</h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    읽고 끝내지 않도록, “다음 행동”을 제품으로 연결했어요.
                  </p>
                </div>
                <Link
                  href="/products"
                  className="focus-visible:focus-ring rounded-full border border-border bg-background px-3 py-2 text-xs font-semibold hover:bg-muted"
                >
                  제품 더 보기
                </Link>
              </div>

              <div className="mt-5">
                <ProductCards products={relatedProducts} ctaLabel="실행하기" />
              </div>

              <p className="mt-4 text-xs text-muted-foreground">
                결제/배송은 다음 단계에서 붙입니다. 지금은 전환 흐름을 먼저 고정합니다.
              </p>
            </section>
          ) : null}

          {item.kind === "BLOG" ? (
            <div className="mt-4">
              <BlogComments slug={item.slug} />
            </div>
          ) : null}

          <div className="mt-4 grid gap-4">
            <ReviewsSection
              targetType="content"
              targetSlug={item.slug}
              title={item.title}
            />
            <QnaSection
              targetType="content"
              targetSlug={item.slug}
              title={item.title}
            />
          </div>
        </section>

        <aside className="md:col-span-4">
          <div className="grid gap-4">
            <ProgressWidget
              slug={item.slug}
              title={item.title}
              mode={item.kind === "BLOG" ? "SCROLL" : "TIME"}
            />

            {item.kind === "BLOG" ? (
              <BlogActions slug={item.slug} title={item.title} />
            ) : null}

            <div className="rounded-3xl border border-border bg-card p-6">
              <div className="text-xs text-muted-foreground">사회적 증거</div>
              <div className="mt-2 text-sm font-semibold">
                {item.ratingAvg.toFixed(1)} / 5.0 · {item.ratingCount}개 리뷰
              </div>

              {item.toc?.length ? (
                <div className="mt-5 rounded-2xl border border-border bg-background p-4">
                  <div className="text-xs text-muted-foreground">목차</div>
                  <ol className="mt-2 space-y-2 text-sm">
                    {item.toc.slice(0, 8).map((t, idx) => (
                      <li key={`${idx}-${t}`} className="text-muted-foreground">
                        <span className="mr-2 text-muted-foreground/70">
                          {idx + 1}.
                        </span>
                        {t}
                      </li>
                    ))}
                  </ol>
                </div>
              ) : null}

              <div className="mt-5 flex flex-wrap gap-2">
                {item.tags.map((t) => (
                  <span
                    key={t}
                    className="rounded-full border border-border bg-background px-2 py-1 text-xs text-muted-foreground"
                  >
                    {t}
                  </span>
                ))}
              </div>

              <div className="mt-6 border-t border-border/70 pt-5">
                <div className="text-xs text-muted-foreground">추천 실행 제품</div>
                <Link
                  href="/products/digital-planner-pro"
                  className="focus-visible:focus-ring mt-2 block rounded-2xl border border-border bg-background p-4 hover:bg-muted"
                >
                  <div className="text-sm font-semibold">
                    디지털 플래너 Pro (2026)
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    배운 내용을 바로 계획으로 옮기는 가장 빠른 방법
                  </p>
                </Link>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}

