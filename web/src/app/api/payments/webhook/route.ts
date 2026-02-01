import type Stripe from "stripe";
import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { prisma } from "@/lib/server/prisma";
import { getStripe } from "@/lib/server/stripe";
import { rateLimit } from "@/lib/server/rateLimit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function getClientIp(h: Headers) {
  const xff = h.get("x-forwarded-for") ?? "";
  const first = xff.split(",")[0]?.trim();
  return first || h.get("x-real-ip") || "local";
}

async function finalizePaid(orderId: string, stripeSession?: Stripe.Checkout.Session) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { items: true },
  });
  if (!order) return;
  if (order.paymentStatus === "PAID") return;

  const hasPhysical = order.items.some((it) => it.kind === "실물");

  await prisma.order.update({
    where: { id: order.id },
    data: {
      paymentStatus: "PAID",
      status: hasPhysical ? "배송준비" : "결제완료",
      paymentProvider: "stripe",
      checkoutSessionId: stripeSession?.id ?? order.checkoutSessionId,
      paymentIntentId:
        typeof stripeSession?.payment_intent === "string"
          ? stripeSession.payment_intent
          : order.paymentIntentId,
    },
  });
}

export async function POST(req: Request) {
  const h = await headers();
  const ip = getClientIp(h);
  const rl = rateLimit(`payments:webhook:${ip}`, { windowMs: 60_000, max: 200 });
  if (!rl.ok) {
    return NextResponse.json({ error: "RATE_LIMITED" }, { status: 429 });
  }

  const stripe = getStripe();
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!stripe || !webhookSecret) {
    return NextResponse.json(
      { error: "STRIPE_NOT_CONFIGURED" },
      { status: 500 }
    );
  }

  const sig = h.get("stripe-signature");
  if (!sig) {
    return NextResponse.json({ error: "MISSING_SIGNATURE" }, { status: 400 });
  }

  const raw = Buffer.from(await req.arrayBuffer());
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(raw, sig, webhookSecret);
  } catch {
    return NextResponse.json({ error: "INVALID_SIGNATURE" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const orderId = session.metadata?.orderId || session.client_reference_id;
    if (orderId) {
      await finalizePaid(String(orderId), session);
    }
  }

  if (event.type === "payment_intent.payment_failed") {
    const pi = event.data.object as Stripe.PaymentIntent;
    const orderId = pi.metadata?.orderId;
    if (orderId) {
      await prisma.order.update({
        where: { id: String(orderId) },
        data: {
          paymentStatus: "FAILED",
          status: "결제대기",
          paymentProvider: "stripe",
          paymentIntentId: pi.id,
        },
      }).catch(() => {});
    }
  }

  return NextResponse.json({ received: true });
}

