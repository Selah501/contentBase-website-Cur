import { NextResponse } from "next/server";
import { prisma } from "@/lib/server/prisma";
import { getAnonId } from "@/lib/server/anon";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/server/auth";
import { z } from "zod";
import { rateLimit } from "@/lib/server/rateLimit";

function getClientIp(req: Request) {
  const xff = req.headers.get("x-forwarded-for") ?? "";
  const first = xff.split(",")[0]?.trim();
  return first || req.headers.get("x-real-ip") || "local";
}

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const rl = rateLimit(`challenge:progress:${ip}`, { windowMs: 60_000, max: 120 });
  if (!rl.ok) return NextResponse.json({ error: "RATE_LIMITED" }, { status: 429 });

  const session = await getServerSession(authOptions);
  const userId = session?.user?.id ?? null;
  const anonId = await getAnonId();
  const json = await req.json().catch(() => null);
  const BodySchema = z.object({
    challengeId: z.string().min(1).max(64),
    days: z.coerce.number().int().min(1).max(365),
  });
  const parsed = BodySchema.safeParse(json);
  if (!parsed.success) return NextResponse.json({ error: "INVALID_BODY" }, { status: 400 });

  const challengeId = parsed.data.challengeId;
  const days = parsed.data.days;

  const entry = await prisma.challengeEntry.findFirst({
    where: userId ? { userId, challengeId } : { anonId, challengeId },
  });
  if (!entry) return NextResponse.json({ error: "NO_ENTRY" }, { status: 400 });

  const nextDone = Math.min(days, entry.doneDays + 1);
  const updated = await prisma.challengeEntry.update({
    where: { id: entry.id },
    data: { doneDays: nextDone },
  });

  return NextResponse.json({
    entry: {
      id: updated.id,
      challengeId: updated.challengeId,
      nickname: updated.nickname,
      startedAt: updated.startedAt.getTime(),
      doneDays: updated.doneDays,
    },
  });
}

