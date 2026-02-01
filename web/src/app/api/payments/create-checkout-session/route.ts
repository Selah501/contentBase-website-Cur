import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { z } from "zod";
import { prisma } from "@/lib/server/prisma";
import { getStripe } from "@/lib/server/stripe";
import { getSiteUrl } from "@/lib/server/site";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/server/auth";
import { rateLimit } from "@/lib/server/rateLimit";
import type Stripe from "stripe";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const BodySchema = z.object({
  orderId: z.string().min(1),
});

async function getAnonId() {
  const store = await cookies();
  const id = store.get("ga_anon_id")?.value;
  return id ?? "missing";
}

function getClientIp(req: Request) {
  const xff = req.headers.get("x-forwarded-for") ?? "";
  const first = xff.split(",")[0]?.trim();
  return first || req.headers.get("x-real-ip") || "local";
}

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const rl = rateLimit(`payments:create:${ip}`, { windowMs: 60_000, max: 20 });
  if (!rl.ok) {
    return NextResponse.json(
      { error: "RATE_LIMITED" },
      {
        status: 429,
        headers: {
          "Retry-After": String(Math.ceil((rl.resetAt - Date.now()) / 1000)),
        },
      }
    );
  }

  const stripe = getStripe();
  if (!stripe || !process.env.STRIPE_WEBHOOK_SECRET) {
    return NextResponse.json(
      { error: "STRIPE_NOT_CONFIGURED" },
      { status: 500 }
    );
  }

  const json = await req.json().catch(() => null);
  const parsed = BodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "INVALID_BODY" }, { status: 400 });
  }

  const session = await getServerSession(authOptions);
  const userId = session?.user?.id ?? null;
  const anonId = await getAnonId();

  const order = await prisma.order.findFirst({
    where: userId
      ? { id: parsed.data.orderId, userId }
      : { id: parsed.data.orderId, anonId },
    include: { items: true },
  });

  if (!order) {
    return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
  }
  if (order.paymentStatus === "PAID") {
    return NextResponse.json({ error: "ALREADY_PAID" }, { status: 400 });
  }

  const siteUrl = getSiteUrl();
  const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = order.items.map(
    (it) => ({
    quantity: it.qty,
    price_data: {
      currency: "krw",
      unit_amount: it.unitPriceKRW,
      product_data: {
        name: it.title,
        metadata: {
          slug: it.slug,
          kind: it.kind,
        },
      },
    },
    })
  );

  const shippingOptions: Stripe.Checkout.SessionCreateParams.ShippingOption[] | undefined =
    order.shippingKRW > 0
      ? [
          {
            shipping_rate_data: {
              type: "fixed_amount",
              fixed_amount: { currency: "krw", amount: order.shippingKRW },
              display_name: "배송비",
            },
          },
        ]
      : undefined;

  const checkout = await stripe.checkout.sessions.create({
    mode: "payment",
    locale: "ko",
    line_items: lineItems,
    shipping_options: shippingOptions,
    success_url: `${siteUrl}/orders/${order.id}?paid=1`,
    cancel_url: `${siteUrl}/orders/${order.id}?canceled=1`,
    client_reference_id: order.id,
    metadata: { orderId: order.id },
    payment_intent_data: { metadata: { orderId: order.id } },
  });

  await prisma.order.update({
    where: { id: order.id },
    data: {
      paymentProvider: "stripe",
      checkoutSessionId: checkout.id,
      paymentIntentId:
        typeof checkout.payment_intent === "string"
          ? checkout.payment_intent
          : null,
      status: "결제대기",
      paymentStatus: "UNPAID",
    },
  });

  if (!checkout.url) {
    return NextResponse.json(
      { error: "CHECKOUT_URL_MISSING" },
      { status: 500 }
    );
  }

  return NextResponse.json({ url: checkout.url });
}

