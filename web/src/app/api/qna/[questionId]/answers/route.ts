import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { prisma } from "@/lib/server/prisma";
import { getAnonId } from "@/lib/server/anon";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/server/auth";
import { z } from "zod";
import { rateLimit } from "@/lib/server/rateLimit";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ questionId: string }> }
) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "local";
  const rl = rateLimit(`qna:answer:${ip}`, { windowMs: 60_000, max: 120 });
  if (!rl.ok) return NextResponse.json({ error: "RATE_LIMITED" }, { status: 429 });

  const session = await getServerSession(authOptions);
  const userId = session?.user?.id ?? null;
  const anonId = await getAnonId();
  const { questionId } = await params;

  const ParamSchema = z.object({ questionId: z.string().min(1).max(80) });
  const paramOk = ParamSchema.safeParse({ questionId });
  if (!paramOk.success) return NextResponse.json({ error: "BAD_ID" }, { status: 400 });

  const json = await req.json().catch(() => null);
  const BodySchema = z.object({ body: z.string().min(1).max(1200) });
  const parsed = BodySchema.safeParse(json);
  if (!parsed.success) return NextResponse.json({ error: "INVALID_BODY" }, { status: 400 });

  const text = parsed.data.body.trim();

  const exists = await prisma.question.findFirst({ where: { id: questionId } });
  if (!exists) return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });

  const created = await prisma.answer.create({
    data: { anonId, userId, questionId, body: text },
  });

  return NextResponse.json({
    answer: {
      id: created.id,
      createdAt: created.createdAt.getTime(),
      body: created.body,
    },
  });
}

