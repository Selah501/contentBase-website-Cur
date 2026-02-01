import { NextResponse } from "next/server";
import { prisma } from "@/lib/server/prisma";
import { getAnonId } from "@/lib/server/anon";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/server/auth";
import { z } from "zod";
import { rateLimit } from "@/lib/server/rateLimit";

const TargetSchema = z.object({
  targetType: z.enum(["content", "product"]),
  targetSlug: z.string().min(1).max(200),
});

function getClientIp(req: Request) {
  const xff = req.headers.get("x-forwarded-for") ?? "";
  const first = xff.split(",")[0]?.trim();
  return first || req.headers.get("x-real-ip") || "local";
}

export async function GET(req: Request) {
  const ip = getClientIp(req);
  const rl = rateLimit(`reviews:get:${ip}`, { windowMs: 60_000, max: 240 });
  if (!rl.ok) return NextResponse.json({ error: "RATE_LIMITED" }, { status: 429 });

  const url = new URL(req.url);
  const t = TargetSchema.safeParse({
    targetType: url.searchParams.get("targetType"),
    targetSlug: url.searchParams.get("targetSlug"),
  });
  if (!t.success) return NextResponse.json({ error: "BAD_TARGET" }, { status: 400 });

  const rows = await prisma.review.findMany({
    where: { targetType: t.data.targetType, targetSlug: t.data.targetSlug },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return NextResponse.json({
    reviews: rows.map((r) => ({
      id: r.id,
      createdAt: r.createdAt.getTime(),
      rating: r.rating,
      body: r.body,
    })),
  });
}

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const rl = rateLimit(`reviews:post:${ip}`, { windowMs: 60_000, max: 60 });
  if (!rl.ok) return NextResponse.json({ error: "RATE_LIMITED" }, { status: 429 });

  const session = await getServerSession(authOptions);
  const userId = session?.user?.id ?? null;
  const anonId = await getAnonId();
  const json = await req.json().catch(() => null);
  const BodySchema = TargetSchema.extend({
    rating: z.coerce.number().int().min(1).max(5),
    body: z.string().min(1).max(800),
  });
  const parsed = BodySchema.safeParse(json);
  if (!parsed.success) return NextResponse.json({ error: "INVALID_BODY" }, { status: 400 });

  const rating = parsed.data.rating;
  const text = parsed.data.body.trim();

  const created = await prisma.review.create({
    data: {
      anonId,
      userId,
      targetType: parsed.data.targetType,
      targetSlug: parsed.data.targetSlug,
      rating,
      body: text,
    },
  });

  return NextResponse.json({
    review: {
      id: created.id,
      createdAt: created.createdAt.getTime(),
      rating: created.rating,
      body: created.body,
    },
  });
}

