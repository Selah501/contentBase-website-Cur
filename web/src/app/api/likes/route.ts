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
  const rl = rateLimit(`likes:get:${ip}`, { windowMs: 60_000, max: 600 });
  if (!rl.ok) return NextResponse.json({ error: "RATE_LIMITED" }, { status: 429 });

  const session = await getServerSession(authOptions);
  const userId = session?.user?.id ?? null;
  const anonId = await getAnonId();
  const url = new URL(req.url);
  const t = TargetSchema.safeParse({
    targetType: url.searchParams.get("targetType"),
    targetSlug: url.searchParams.get("targetSlug"),
  });
  if (!t.success) return NextResponse.json({ error: "BAD_TARGET" }, { status: 400 });

  const [count, mine] = await Promise.all([
    prisma.like.count({
      where: { targetType: t.data.targetType, targetSlug: t.data.targetSlug },
    }),
    prisma.like.findFirst({
      where: userId
        ? { userId, targetType: t.data.targetType, targetSlug: t.data.targetSlug }
        : { anonId, targetType: t.data.targetType, targetSlug: t.data.targetSlug },
      select: { id: true },
    }),
  ]);

  return NextResponse.json({ count, liked: Boolean(mine) });
}

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const rl = rateLimit(`likes:post:${ip}`, { windowMs: 60_000, max: 240 });
  if (!rl.ok) return NextResponse.json({ error: "RATE_LIMITED" }, { status: 429 });

  const session = await getServerSession(authOptions);
  const userId = session?.user?.id ?? null;
  const anonId = await getAnonId();
  const json = await req.json().catch(() => null);
  const BodySchema = TargetSchema.extend({
    action: z.literal("toggle").optional(),
  });
  const parsed = BodySchema.safeParse(json);
  if (!parsed.success) return NextResponse.json({ error: "INVALID_BODY" }, { status: 400 });

  const targetType = parsed.data.targetType;
  const targetSlug = parsed.data.targetSlug;

  const existing = await prisma.like.findFirst({
    where: userId
      ? { userId, targetType, targetSlug }
      : { anonId, targetType, targetSlug },
    select: { id: true },
  });

  if (existing) {
    await prisma.like.delete({ where: { id: existing.id } });
  } else {
    await prisma.like.create({ data: { anonId, userId, targetType, targetSlug } });
  }

  const count = await prisma.like.count({ where: { targetType, targetSlug } });
  const liked = !existing;

  return NextResponse.json({ count, liked });
}

