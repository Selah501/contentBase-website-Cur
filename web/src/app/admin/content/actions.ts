"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/server/prisma";
import { requireAdmin } from "@/lib/server/admin";

function toJsonString(v: string[]) {
  return JSON.stringify(v);
}

function splitCsv(s: string) {
  return s
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean)
    .slice(0, 30);
}

const ContentSchema = z.object({
  slug: z.string().min(1).max(64).regex(/^[a-z0-9-]+$/),
  kind: z.enum(["VOD", "PDF", "BLOG"]),
  title: z.string().min(1).max(120),
  summary: z.string().min(1).max(400),
  level: z.enum(["입문", "중급", "고급"]),
  minutes: z.coerce.number().int().min(1).max(10000).optional().or(z.literal("")).transform((v) => (v === "" ? undefined : v)),
  pages: z.coerce.number().int().min(1).max(100000).optional().or(z.literal("")).transform((v) => (v === "" ? undefined : v)),
  tocCsv: z.string().optional().default(""),
  tagsCsv: z.string().optional().default(""),
  relatedProductSlugsCsv: z.string().optional().default(""),
  instructor: z.string().optional().default(""),
  publishedAt: z.string().optional().default(""),
  bodyMarkdown: z.string().optional().default(""),
});

export async function upsertContentAction(formData: FormData) {
  await requireAdmin();
  const raw = Object.fromEntries(formData.entries());
  const parsed = ContentSchema.safeParse(raw);
  if (!parsed.success) {
    throw new Error("INVALID_INPUT");
  }

  const v = parsed.data;
  const tags = splitCsv(v.tagsCsv);
  const toc = splitCsv(v.tocCsv);
  const related = splitCsv(v.relatedProductSlugsCsv);
  const publishedAt = v.publishedAt?.trim()
    ? new Date(v.publishedAt.trim())
    : null;

  await prisma.content.upsert({
    where: { slug: v.slug },
    update: {
      kind: v.kind,
      title: v.title,
      summary: v.summary,
      level: v.level,
      minutes: v.kind === "VOD" ? (v.minutes ?? null) : null,
      pages: v.kind === "PDF" ? (v.pages ?? null) : null,
      tocJson: toc.length ? toJsonString(toc) : null,
      tagsJson: toJsonString(tags),
      relatedProductSlugsJson: related.length ? toJsonString(related) : null,
      instructor: v.instructor?.trim() ? v.instructor.trim().slice(0, 60) : null,
      publishedAt,
      bodyMarkdown: v.kind === "BLOG" ? (v.bodyMarkdown ?? "") : null,
    },
    create: {
      slug: v.slug,
      kind: v.kind,
      title: v.title,
      summary: v.summary,
      level: v.level,
      minutes: v.kind === "VOD" ? (v.minutes ?? null) : null,
      pages: v.kind === "PDF" ? (v.pages ?? null) : null,
      tocJson: toc.length ? toJsonString(toc) : null,
      tagsJson: toJsonString(tags),
      relatedProductSlugsJson: related.length ? toJsonString(related) : null,
      instructor: v.instructor?.trim() ? v.instructor.trim().slice(0, 60) : null,
      publishedAt,
      bodyMarkdown: v.kind === "BLOG" ? (v.bodyMarkdown ?? "") : null,
      ratingAvg: 0,
      ratingCount: 0,
    },
  });

  revalidatePath("/admin/content");
  revalidatePath("/content");
  redirect(`/admin/content/${v.slug}`);
}

export async function deleteContentAction(formData: FormData) {
  await requireAdmin();
  const slug = String(formData.get("slug") ?? "").trim();
  if (!slug) throw new Error("INVALID_INPUT");
  await prisma.content.delete({ where: { slug } });
  revalidatePath("/admin/content");
  revalidatePath("/content");
  redirect("/admin/content");
}

