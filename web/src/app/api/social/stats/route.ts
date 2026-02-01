import { NextResponse } from "next/server";
import { prisma } from "@/lib/server/prisma";
import { z } from "zod";
import { rateLimit } from "@/lib/server/rateLimit";

function getClientIp(req: Request) {
  const xff = req.headers.get("x-forwarded-for") ?? "";
  const first = xff.split(",")[0]?.trim();
  return first || req.headers.get("x-real-ip") || "local";
}

export async function GET(req: Request) {
  const ip = getClientIp(req);
  const rl = rateLimit(`social:stats:${ip}`, { windowMs: 60_000, max: 600 });
  if (!rl.ok) return NextResponse.json({ error: "RATE_LIMITED" }, { status: 429 });

  const url = new URL(req.url);
  const QuerySchema = z.object({
    targetType: z.enum(["content", "product"]),
    slugs: z.string().optional().default(""),
  });
  const parsed = QuerySchema.safeParse({
    targetType: url.searchParams.get("targetType"),
    slugs: url.searchParams.get("slugs") ?? "",
  });
  if (!parsed.success) return NextResponse.json({ error: "BAD_TARGET" }, { status: 400 });

  const targetType = parsed.data.targetType;
  const raw = parsed.data.slugs;
  const slugs = Array.from(new Set(raw.split(",").map((s) => s.trim()).filter(Boolean))).slice(0, 50);

  if (slugs.length === 0) return NextResponse.json({ stats: {} });

  const [likeGroups, commentGroups] = await Promise.all([
    prisma.like.groupBy({
      by: ["targetSlug"],
      where: { targetType, targetSlug: { in: slugs } },
      _count: { _all: true },
    }),
    prisma.comment.groupBy({
      by: ["targetSlug"],
      where: { targetType, targetSlug: { in: slugs } },
      _count: { _all: true },
    }),
  ]);

  const likesMap = new Map<string, number>(
    likeGroups.map((g) => [g.targetSlug, g._count._all])
  );
  const commentsMap = new Map<string, number>(
    commentGroups.map((g) => [g.targetSlug, g._count._all])
  );

  const stats: Record<string, { likes: number; comments: number }> = {};
  for (const slug of slugs) {
    stats[slug] = {
      likes: likesMap.get(slug) ?? 0,
      comments: commentsMap.get(slug) ?? 0,
    };
  }

  return NextResponse.json({ stats });
}

