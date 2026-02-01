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
  const rl = rateLimit(`qna:get:${ip}`, { windowMs: 60_000, max: 240 });
  if (!rl.ok) return NextResponse.json({ error: "RATE_LIMITED" }, { status: 429 });

  const url = new URL(req.url);
  const t = TargetSchema.safeParse({
    targetType: url.searchParams.get("targetType"),
    targetSlug: url.searchParams.get("targetSlug"),
  });
  if (!t.success) return NextResponse.json({ error: "BAD_TARGET" }, { status: 400 });

  const rows = await prisma.question.findMany({
    where: { targetType: t.data.targetType, targetSlug: t.data.targetSlug },
    include: { answers: { orderBy: { createdAt: "asc" }, take: 20 } },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return NextResponse.json({
    questions: rows.map((q) => ({
      id: q.id,
      createdAt: q.createdAt.getTime(),
      title: q.title,
      body: q.body,
      answers: q.answers.map((a) => ({
        id: a.id,
        createdAt: a.createdAt.getTime(),
        body: a.body,
      })),
    })),
  });
}

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const rl = rateLimit(`qna:post:${ip}`, { windowMs: 60_000, max: 60 });
  if (!rl.ok) return NextResponse.json({ error: "RATE_LIMITED" }, { status: 429 });

  const session = await getServerSession(authOptions);
  const userId = session?.user?.id ?? null;
  const anonId = await getAnonId();
  const json = await req.json().catch(() => null);
  const BodySchema = TargetSchema.extend({
    title: z.string().min(1).max(80),
    body: z.string().min(1).max(1200),
  });
  const parsed = BodySchema.safeParse(json);
  if (!parsed.success) return NextResponse.json({ error: "INVALID_BODY" }, { status: 400 });

  const title = parsed.data.title.trim();
  const text = parsed.data.body.trim();

  const created = await prisma.question.create({
    data: {
      anonId,
      userId,
      targetType: parsed.data.targetType,
      targetSlug: parsed.data.targetSlug,
      title,
      body: text,
    },
  });

  return NextResponse.json({
    question: {
      id: created.id,
      createdAt: created.createdAt.getTime(),
      title: created.title,
      body: created.body,
      answers: [],
    },
  });
}

