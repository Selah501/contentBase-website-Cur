import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/server/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/server/auth";
import { z } from "zod";
import { rateLimit } from "@/lib/server/rateLimit";

type PostBody = {
  cartItems: { slug: string; qty: number }[];
  address?: {
    receiver: string;
    phone: string;
    address1: string;
    address2?: string;
    memo?: string;
  };
};

const PostBodySchema = z.object({
  cartItems: z
    .array(
      z.object({
        slug: z.string().min(1),
        qty: z.number().int().min(1).max(99).optional(),
      })
    )
    .max(30),
  address: z
    .object({
      receiver: z.string().min(1),
      phone: z.string().min(1),
      address1: z.string().min(1),
      address2: z.string().optional(),
      memo: z.string().optional(),
    })
    .optional(),
});

async function getAnonId() {
  const store = await cookies();
  const id = store.get("ga_anon_id")?.value;
  return id ?? "missing";
}

export async function GET() {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id ?? null;
  const anonId = await getAnonId();
  const orders = await prisma.order.findMany({
    where: userId ? { userId } : { anonId },
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({
    orders: orders.map((o) => ({
      id: o.id,
      createdAt: o.createdAt.getTime(),
      items: o.items,
      subtotalKRW: o.subtotalKRW,
      shippingKRW: o.shippingKRW,
      totalKRW: o.totalKRW,
      status: o.status,
      paymentStatus: o.paymentStatus,
      address: o.addressJson ? JSON.parse(o.addressJson) : undefined,
      digitalDownloads: o.items
        .filter((it) => it.kind === "디지털")
        .map((it) => ({ slug: it.slug, label: `${it.title} 다운로드(데모)` })),
    })),
  });
}

export async function POST(req: Request) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "local";
  const rl = rateLimit(`orders:create:${ip}`, { windowMs: 60_000, max: 30 });
  if (!rl.ok) {
    return NextResponse.json({ error: "RATE_LIMITED" }, { status: 429 });
  }

  const session = await getServerSession(authOptions);
  const userId = session?.user?.id ?? null;
  const anonId = await getAnonId();
  const json = await req.json().catch(() => null);
  const parsed = PostBodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "INVALID_BODY" }, { status: 400 });
  }
  const body = parsed.data as PostBody;

  const cartItems = Array.isArray(body.cartItems) ? body.cartItems : [];
  const normalized = cartItems
    .filter((x) => x && typeof x.slug === "string")
    .map((x) => ({
      slug: x.slug,
      qty: Math.max(1, Math.min(99, Math.floor(Number(x.qty ?? 1)))),
    }))
    .slice(0, 30);

  const slugs = normalized.map((x) => x.slug);
  const products = await prisma.product.findMany({
    where: { slug: { in: slugs } },
  });
  const bySlug = new Map(products.map((p) => [p.slug, p]));

  const items = normalized
    .map((ci) => {
      const p = bySlug.get(ci.slug);
      if (!p) return null;
      return {
        slug: p.slug,
        title: p.title,
        kind: p.kind,
        qty: ci.qty,
        unitPriceKRW: p.priceKRW,
      };
    })
    .filter(Boolean) as {
    slug: string;
    title: string;
    kind: string;
    qty: number;
    unitPriceKRW: number;
  }[];

  if (items.length === 0) {
    return NextResponse.json({ error: "EMPTY_CART" }, { status: 400 });
  }

  const subtotalKRW = items.reduce(
    (sum, it) => sum + it.unitPriceKRW * it.qty,
    0
  );
  const hasPhysical = items.some((it) => it.kind === "실물");
  const shippingKRW = hasPhysical ? 3000 : 0;
  const totalKRW = subtotalKRW + shippingKRW;

  const addressJson =
    hasPhysical && body.address ? JSON.stringify(body.address) : null;

  const order = await prisma.order.create({
    data: {
      anonId,
      userId,
      status: "결제대기",
      paymentStatus: "UNPAID",
      subtotalKRW,
      shippingKRW,
      totalKRW,
      addressJson,
      items: {
        create: items,
      },
    },
    include: { items: true },
  });

  return NextResponse.json({ order: { id: order.id } });
}

