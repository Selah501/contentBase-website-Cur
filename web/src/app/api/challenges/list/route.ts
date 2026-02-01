import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { listChallenges } from "@/lib/server/catalog";
import { rateLimit } from "@/lib/server/rateLimit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function getClientIp(h: Headers) {
  const xff = h.get("x-forwarded-for") ?? "";
  const first = xff.split(",")[0]?.trim();
  return first || h.get("x-real-ip") || "local";
}

export async function GET() {
  const h = await headers();
  const ip = getClientIp(h);
  const rl = rateLimit(`challenges:list:${ip}`, { windowMs: 60_000, max: 120 });
  if (!rl.ok) {
    return NextResponse.json({ error: "RATE_LIMITED" }, { status: 429 });
  }

  const challenges = await listChallenges();
  return NextResponse.json({ challenges });
}

