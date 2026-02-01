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
  const rl = rateLimit(`challenge:leaderboard:${ip}`, { windowMs: 60_000, max: 600 });
  if (!rl.ok) return NextResponse.json({ error: "RATE_LIMITED" }, { status: 429 });

  const url = new URL(req.url);
  const parsed = z
    .object({ challengeId: z.string().min(1).max(64) })
    .safeParse({ challengeId: url.searchParams.get("challengeId") });
  if (!parsed.success)
    return NextResponse.json({ error: "BAD_CHALLENGE" }, { status: 400 });
  const challengeId = parsed.data.challengeId;

  const rows = await prisma.challengeEntry.findMany({
    where: { challengeId },
    orderBy: [{ doneDays: "desc" }, { updatedAt: "desc" }],
    take: 20,
  });

  return NextResponse.json({
    leaderboard: rows.map((r) => ({
      nickname: r.nickname,
      doneDays: r.doneDays,
      updatedAt: r.updatedAt.getTime(),
    })),
  });
}

