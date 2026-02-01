import { NextResponse } from "next/server";
import { prisma } from "@/lib/server/prisma";
import { getAnonId } from "@/lib/server/anon";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/server/auth";
import { z } from "zod";
import { rateLimit } from "@/lib/server/rateLimit";

const ChallengeIdSchema = z.string().min(1).max(64);
const NickSchema = z.string().min(1).max(16);

function getClientIp(req: Request) {
  const xff = req.headers.get("x-forwarded-for") ?? "";
  const first = xff.split(",")[0]?.trim();
  return first || req.headers.get("x-real-ip") || "local";
}

export async function GET(req: Request) {
  const ip = getClientIp(req);
  const rl = rateLimit(`challenge:entry:get:${ip}`, { windowMs: 60_000, max: 240 });
  if (!rl.ok) return NextResponse.json({ error: "RATE_LIMITED" }, { status: 429 });

  const session = await getServerSession(authOptions);
  const userId = session?.user?.id ?? null;
  const anonId = await getAnonId();
  const url = new URL(req.url);
  const challengeIdRaw = url.searchParams.get("challengeId") ?? "";
  const challengeId = ChallengeIdSchema.safeParse(String(challengeIdRaw));
  if (!challengeId.success)
    return NextResponse.json({ error: "BAD_CHALLENGE" }, { status: 400 });

  const entry = await prisma.challengeEntry.findFirst({
    where: userId ? { userId, challengeId: challengeId.data } : { anonId, challengeId: challengeId.data },
  });

  if (!entry) return NextResponse.json({ entry: null });

  return NextResponse.json({
    entry: {
      id: entry.id,
      challengeId: entry.challengeId,
      nickname: entry.nickname,
      startedAt: entry.startedAt.getTime(),
      doneDays: entry.doneDays,
    },
  });
}

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const rl = rateLimit(`challenge:entry:post:${ip}`, { windowMs: 60_000, max: 80 });
  if (!rl.ok) return NextResponse.json({ error: "RATE_LIMITED" }, { status: 429 });

  const session = await getServerSession(authOptions);
  const userId = session?.user?.id ?? null;
  const anonId = await getAnonId();
  const json = await req.json().catch(() => null);
  const BodySchema = z.object({
    challengeId: ChallengeIdSchema,
    nickname: z.string().optional(),
  });
  const parsed = BodySchema.safeParse(json);
  if (!parsed.success) return NextResponse.json({ error: "INVALID_BODY" }, { status: 400 });

  const challengeId = parsed.data.challengeId;
  const nickname = (parsed.data.nickname ?? "익명").trim().slice(0, 16) || "익명";

  // userId가 있으면 userId 기준으로 찾고, 없으면 anonId 기준
  const existing = await prisma.challengeEntry.findFirst({
    where: userId ? { userId, challengeId } : { anonId, challengeId },
  });

  const entry = existing
    ? await prisma.challengeEntry.update({
        where: { id: existing.id },
        data: { nickname, userId: userId ?? existing.userId },
      })
    : await prisma.challengeEntry.create({
        data: { anonId, userId, challengeId, nickname, doneDays: 0 },
      });

  return NextResponse.json({
    entry: {
      id: entry.id,
      challengeId: entry.challengeId,
      nickname: entry.nickname,
      startedAt: entry.startedAt.getTime(),
      doneDays: entry.doneDays,
    },
  });
}

