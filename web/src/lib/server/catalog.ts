import { prisma } from "@/lib/server/prisma";
import type { ContentItem, Product } from "@/lib/types";

function parseJsonArray(raw: string | null | undefined): string[] {
  if (!raw) return [];
  try {
    const v = JSON.parse(raw) as unknown;
    return Array.isArray(v) ? (v.filter((x) => typeof x === "string") as string[]) : [];
  } catch {
    return [];
  }
}

export type ChallengeDto = {
  id: string;
  title: string;
  subtitle: string;
  days: number;
  spark: string;
};

export async function listContent(): Promise<ContentItem[]> {
  const rows = await prisma.content.findMany({
    orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
  });
  return rows.map((c) => ({
    slug: c.slug,
    kind: c.kind as ContentItem["kind"],
    title: c.title,
    summary: c.summary,
    level: c.level as ContentItem["level"],
    minutes: c.minutes ?? undefined,
    pages: c.pages ?? undefined,
    toc: parseJsonArray(c.tocJson),
    bodyMarkdown: c.bodyMarkdown ?? undefined,
    publishedAt: c.publishedAt ? c.publishedAt.toISOString().slice(0, 10) : undefined,
    relatedProductSlugs: parseJsonArray(c.relatedProductSlugsJson),
    tags: parseJsonArray(c.tagsJson),
    instructor: c.instructor ?? undefined,
    ratingAvg: c.ratingAvg,
    ratingCount: c.ratingCount,
  }));
}

export async function getContentBySlug(slug: string): Promise<ContentItem | null> {
  const c = await prisma.content.findUnique({ where: { slug } });
  if (!c) return null;
  return {
    slug: c.slug,
    kind: c.kind as ContentItem["kind"],
    title: c.title,
    summary: c.summary,
    level: c.level as ContentItem["level"],
    minutes: c.minutes ?? undefined,
    pages: c.pages ?? undefined,
    toc: parseJsonArray(c.tocJson),
    bodyMarkdown: c.bodyMarkdown ?? undefined,
    publishedAt: c.publishedAt ? c.publishedAt.toISOString().slice(0, 10) : undefined,
    relatedProductSlugs: parseJsonArray(c.relatedProductSlugsJson),
    tags: parseJsonArray(c.tagsJson),
    instructor: c.instructor ?? undefined,
    ratingAvg: c.ratingAvg,
    ratingCount: c.ratingCount,
  };
}

export async function listProducts(): Promise<Product[]> {
  const rows = await prisma.product.findMany({ orderBy: { createdAt: "desc" } });
  return rows.map((p) => ({
    slug: p.slug,
    kind: p.kind as Product["kind"],
    title: p.title,
    summary: p.summary,
    priceKRW: p.priceKRW,
    badge: (p.badge ?? undefined) as Product["badge"],
    tags: parseJsonArray(p.tagsJson),
    ratingAvg: p.ratingAvg,
    ratingCount: p.ratingCount,
  }));
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const p = await prisma.product.findUnique({ where: { slug } });
  if (!p) return null;
  return {
    slug: p.slug,
    kind: p.kind as Product["kind"],
    title: p.title,
    summary: p.summary,
    priceKRW: p.priceKRW,
    badge: (p.badge ?? undefined) as Product["badge"],
    tags: parseJsonArray(p.tagsJson),
    ratingAvg: p.ratingAvg,
    ratingCount: p.ratingCount,
  };
}

export async function getProductsBySlugs(slugs: string[]): Promise<Product[]> {
  const uniq = Array.from(new Set(slugs.filter(Boolean)));
  if (uniq.length === 0) return [];
  const rows = await prisma.product.findMany({ where: { slug: { in: uniq } } });
  const map = new Map(
    rows.map((p) => [
      p.slug,
      {
        slug: p.slug,
        kind: p.kind as Product["kind"],
        title: p.title,
        summary: p.summary,
        priceKRW: p.priceKRW,
        badge: (p.badge ?? undefined) as Product["badge"],
        tags: parseJsonArray(p.tagsJson),
        ratingAvg: p.ratingAvg,
        ratingCount: p.ratingCount,
      } satisfies Product,
    ])
  );
  const out: Product[] = [];
  for (const s of uniq) {
    const v = map.get(s);
    if (v) out.push(v);
  }
  return out;
}

export async function listContentRelatedToProduct(productSlug: string): Promise<ContentItem[]> {
  // 초기 단계: JSON 문자열 필드에 대한 contains 검색(작은 데이터셋 가정)
  const needle = `"${productSlug}"`;
  const rows = await prisma.content.findMany({
    where: { relatedProductSlugsJson: { contains: needle } },
    orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
  });
  return rows.map((c) => ({
    slug: c.slug,
    kind: c.kind as ContentItem["kind"],
    title: c.title,
    summary: c.summary,
    level: c.level as ContentItem["level"],
    minutes: c.minutes ?? undefined,
    pages: c.pages ?? undefined,
    toc: parseJsonArray(c.tocJson),
    bodyMarkdown: c.bodyMarkdown ?? undefined,
    publishedAt: c.publishedAt ? c.publishedAt.toISOString().slice(0, 10) : undefined,
    relatedProductSlugs: parseJsonArray(c.relatedProductSlugsJson),
    tags: parseJsonArray(c.tagsJson),
    instructor: c.instructor ?? undefined,
    ratingAvg: c.ratingAvg,
    ratingCount: c.ratingCount,
  }));
}

export async function listChallenges(): Promise<ChallengeDto[]> {
  const rows = await prisma.challenge.findMany({ orderBy: { days: "asc" } });
  return rows.map((c) => ({
    id: c.id,
    title: c.title,
    subtitle: c.subtitle,
    days: c.days,
    spark: c.spark,
  }));
}

