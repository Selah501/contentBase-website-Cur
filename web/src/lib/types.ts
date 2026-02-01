export type ContentKind = "VOD" | "PDF" | "BLOG";

export type ContentLevel = "입문" | "중급" | "고급";

export type ContentItem = {
  slug: string;
  kind: ContentKind;
  title: string;
  summary: string;
  level: ContentLevel;
  minutes?: number; // VOD
  pages?: number; // PDF
  toc?: string[]; // 목차/챕터
  bodyMarkdown?: string; // BLOG (통제된 내부 컨텐츠)
  publishedAt?: string; // ISO date string (BLOG)
  relatedProductSlugs?: string[]; // 콘텐츠 → 제품 전환(추천)
  tags: string[];
  instructor?: string;
  ratingAvg: number; // 0~5
  ratingCount: number;
};

export type ProductKind = "디지털" | "실물";

export type Product = {
  slug: string;
  kind: ProductKind;
  title: string;
  summary: string;
  priceKRW: number;
  badge?: "인기" | "신규" | "할인";
  tags: string[];
  ratingAvg: number;
  ratingCount: number;
};

