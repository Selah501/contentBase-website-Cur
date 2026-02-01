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
  const rl = rateLimit(`comments:get:${ip}`, { windowMs: 60_000, max: 240 });
  if (!rl.ok) return NextResponse.json({ error: "RATE_LIMITED" }, { status: 429 });

  const url = new URL(req.url);
  const t = TargetSchema.safeParse({
    targetType: url.searchParams.get("targetType"),
    targetSlug: url.searchParams.get("targetSlug"),
  });
  if (!t.success) return NextResponse.json({ error: "BAD_TARGET" }, { status: 400 });

  const rows = await prisma.comment.findMany({
    where: { targetType: t.data.targetType, targetSlug: t.data.targetSlug },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return NextResponse.json({
    comments: rows.map((c) => ({
      id: c.id,
      createdAt: c.createdAt.getTime(),
      name: c.name ?? null,
      body: c.body,
    })),
  });
}

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const rl = rateLimit(`comments:post:${ip}`, { windowMs: 60_000, max: 80 });
  if (!rl.ok) return NextResponse.json({ error: "RATE_LIMITED" }, { status: 429 });

  const session = await getServerSession(authOptions);
  const userId = session?.user?.id ?? null;
  const anonId = await getAnonId();
  const json = await req.json().catch(() => null);
  const BodySchema = TargetSchema.extend({
    name: z.string().max(24).optional(),
    body: z.string().min(1).max(500),
  });
  const parsed = BodySchema.safeParse(json);
  if (!parsed.success) return NextResponse.json({ error: "INVALID_BODY" }, { status: 400 });

  const name = parsed.data.name ? parsed.data.name.trim().slice(0, 24) : null;
  const text = parsed.data.body.trim();

  const created = await prisma.comment.create({
    data: {
      anonId,
      userId,
      targetType: parsed.data.targetType,
      targetSlug: parsed.data.targetSlug,
      name,
      body: text,
    },
  });

  return NextResponse.json({
    comment: {
      id: created.id,
      createdAt: created.createdAt.getTime(),
      name: created.name ?? null,
      body: created.body,
    },
  });
}

