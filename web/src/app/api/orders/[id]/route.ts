import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/server/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/server/auth";

async function getAnonId() {
  const store = await cookies();
  const id = store.get("ga_anon_id")?.value;
  return id ?? "missing";
}

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id ?? null;
  const anonId = await getAnonId();
  const { id } = await params;
  const order = await prisma.order.findFirst({
    where: userId ? { id, userId } : { id, anonId },
    include: { items: true },
  });

  if (!order) {
    return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
  }

  // 기존 클라이언트 타입(`src/lib/orders.ts`)에 맞춘 형태로 변환
  return NextResponse.json({
    order: {
      id: order.id,
      createdAt: order.createdAt.getTime(),
      items: order.items,
      subtotalKRW: order.subtotalKRW,
      shippingKRW: order.shippingKRW,
      totalKRW: order.totalKRW,
      status: order.status,
      paymentStatus: order.paymentStatus,
      checkoutSessionId: order.checkoutSessionId ?? undefined,
      address: order.addressJson ? JSON.parse(order.addressJson) : undefined,
      digitalDownloads: order.items
        .filter((it) => it.kind === "디지털")
        .map((it) => ({ slug: it.slug, label: `${it.title} 다운로드(데모)` })),
    },
  });
}

