import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/server/auth";
import { claimAnonDataToUser } from "@/lib/server/claim";
import { getAnonId } from "@/lib/server/anon";
import { rateLimit } from "@/lib/server/rateLimit";

function getClientIp(req: Request) {
  const xff = req.headers.get("x-forwarded-for") ?? "";
  const first = xff.split(",")[0]?.trim();
  return first || req.headers.get("x-real-ip") || "local";
}

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const rl = rateLimit(`claim:${ip}`, { windowMs: 60_000, max: 30 });
  if (!rl.ok) return NextResponse.json({ error: "RATE_LIMITED" }, { status: 429 });

  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) return NextResponse.json({ ok: false }, { status: 401 });

  const anonId = await getAnonId();
  await claimAnonDataToUser({ anonId, userId });

  return NextResponse.json({ ok: true });
}

