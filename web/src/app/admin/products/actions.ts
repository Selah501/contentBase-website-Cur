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

const ProductSchema = z.object({
  slug: z.string().min(1).max(64).regex(/^[a-z0-9-]+$/),
  kind: z.enum(["디지털", "실물"]),
  title: z.string().min(1).max(120),
  summary: z.string().min(1).max(400),
  priceKRW: z.coerce.number().int().min(0).max(100000000),
  badge: z.string().optional().default(""),
  tagsCsv: z.string().optional().default(""),
});

export async function upsertProductAction(formData: FormData) {
  await requireAdmin();
  const raw = Object.fromEntries(formData.entries());
  const parsed = ProductSchema.safeParse(raw);
  if (!parsed.success) throw new Error("INVALID_INPUT");

  const v = parsed.data;
  const tags = splitCsv(v.tagsCsv);
  const badgeRaw = String(v.badge ?? "").trim();
  const badge =
    badgeRaw === "인기" || badgeRaw === "신규" || badgeRaw === "할인"
      ? badgeRaw
      : null;

  await prisma.product.upsert({
    where: { slug: v.slug },
    update: {
      kind: v.kind,
      title: v.title,
      summary: v.summary,
      priceKRW: v.priceKRW,
      badge,
      tagsJson: toJsonString(tags),
    },
    create: {
      slug: v.slug,
      kind: v.kind,
      title: v.title,
      summary: v.summary,
      priceKRW: v.priceKRW,
      badge,
      tagsJson: toJsonString(tags),
      ratingAvg: 0,
      ratingCount: 0,
    },
  });

  revalidatePath("/admin/products");
  revalidatePath("/products");
  redirect(`/admin/products/${v.slug}`);
}

export async function deleteProductAction(formData: FormData) {
  await requireAdmin();
  const slug = String(formData.get("slug") ?? "").trim();
  if (!slug) throw new Error("INVALID_INPUT");
  await prisma.product.delete({ where: { slug } });
  revalidatePath("/admin/products");
  revalidatePath("/products");
  redirect("/admin/products");
}

