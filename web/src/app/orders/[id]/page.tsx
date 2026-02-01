"use client";

import Link from "next/link";
import React from "react";
import { useParams } from "next/navigation";
import { useSearchParams } from "next/navigation";
import type { Order } from "@/lib/orders";

function formatDate(ms: number) {
  try {
    return new Intl.DateTimeFormat("ko-KR", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(ms));
  } catch {
    return new Date(ms).toLocaleString();
  }
}

export default function OrderDetailPage() {
  const params = useParams<{ id: string }>();
  const search = useSearchParams();
  const id = String(params.id ?? "");

  const [serverOrder, setServerOrder] = React.useState<Order | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [paying, setPaying] = React.useState(false);

  React.useEffect(() => {
    setLoading(true);
    fetch(`/api/orders/${encodeURIComponent(id)}`)
      .then(async (res) => {
        if (!res.ok) throw new Error("NOT_FOUND");
        return (await res.json()) as { order: Order };
      })
      .then((data) => setServerOrder(data.order))
      .catch(() => setServerOrder(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <main className="container-app py-10">
        <h1 className="text-2xl font-semibold tracking-tight">주문</h1>
        <p className="mt-2 text-sm text-muted-foreground">불러오는 중…</p>
      </main>
    );
  }

  if (!serverOrder) {
    return (
      <main className="container-app py-10">
        <h1 className="text-2xl font-semibold tracking-tight">주문</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          주문을 찾을 수 없어요.
        </p>
        <div className="mt-6">
          <Link
            href="/products"
            className="focus-visible:focus-ring inline-flex h-11 items-center justify-center rounded-full bg-foreground px-5 text-sm font-semibold text-background hover:opacity-90"
          >
            제품 보러가기
          </Link>
        </div>
      </main>
    );
  }

  const order = serverOrder;
  const paid = search.get("paid") === "1";
  const canceled = search.get("canceled") === "1";

  const canPayAgain = order.paymentStatus !== "PAID";

  const onPayAgain = async () => {
    if (!canPayAgain || paying) return;
    setPaying(true);
    try {
      const res = await fetch("/api/payments/create-checkout-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: order.id }),
      });
      if (!res.ok) throw new Error("CHECKOUT_SESSION_FAILED");
      const data = (await res.json()) as { url?: string };
      if (!data.url) throw new Error("CHECKOUT_URL_MISSING");
      window.location.href = data.url;
    } catch {
      alert("결제창을 여는 데 실패했어요. 잠시 후 다시 시도해주세요.");
    } finally {
      setPaying(false);
    }
  };

  return (
    <main className="container-app py-10">
      <div className="flex flex-col gap-2">
        <p className="text-xs text-muted-foreground">
          주문번호 · {order.id}
        </p>
        <h1 className="text-2xl font-semibold tracking-tight">주문</h1>
        <p className="text-sm text-muted-foreground">
          {formatDate(order.createdAt)} · 주문상태: {order.status} · 결제상태:{" "}
          {order.paymentStatus ?? "UNPAID"}
        </p>
      </div>

      {paid ? (
        <div className="mt-4 rounded-2xl border border-border bg-card p-4 text-sm">
          결제가 완료됐어요. 감사합니다!
        </div>
      ) : null}
      {canceled ? (
        <div className="mt-4 rounded-2xl border border-border bg-card p-4 text-sm">
          결제가 취소됐어요. 원하면 다시 결제할 수 있어요.
        </div>
      ) : null}

      <div className="mt-8 grid gap-4 md:grid-cols-12">
        <section className="md:col-span-8">
          <div className="rounded-3xl border border-border bg-card p-6">
            <h2 className="text-sm font-semibold">구매 내역</h2>
            <div className="mt-4 space-y-3">
              {order.items.map((it) => (
                <div
                  key={it.slug}
                  className="flex items-center justify-between rounded-2xl border border-border bg-background p-4"
                >
                  <div>
                    <div className="text-xs text-muted-foreground">
                      {it.kind} · {it.qty}개
                    </div>
                    <div className="mt-1 text-sm font-semibold">{it.title}</div>
                  </div>
                  <div className="text-sm font-semibold">
                    {(it.unitPriceKRW * it.qty).toLocaleString("ko-KR")}원
                  </div>
                </div>
              ))}
            </div>

            {order.address ? (
              <div className="mt-6 rounded-2xl border border-border bg-background p-5">
                <div className="text-xs text-muted-foreground">배송지</div>
                <div className="mt-2 text-sm font-semibold">
                  {order.address.receiver} · {order.address.phone}
                </div>
                <div className="mt-1 text-sm text-muted-foreground">
                  {order.address.address1} {order.address.address2 ?? ""}
                </div>
                {order.address.memo ? (
                  <div className="mt-2 text-xs text-muted-foreground">
                    메모: {order.address.memo}
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>

          {order.digitalDownloads?.length ? (
            <div className="mt-4 rounded-3xl border border-border bg-card p-6">
              <h2 className="text-sm font-semibold">디지털 다운로드</h2>
              <p className="mt-2 text-xs text-muted-foreground">
                지금은 데모 링크입니다. 다음 단계에서 실제 파일/CDN/권한으로 교체합니다.
              </p>
              <div className="mt-4 grid gap-2">
                {order.digitalDownloads.map((d) => (
                  <a
                    key={d.slug}
                    href="#"
                    className="focus-visible:focus-ring rounded-2xl border border-border bg-background p-4 text-sm font-semibold hover:bg-muted"
                    onClick={(e) => e.preventDefault()}
                  >
                    {d.label}
                  </a>
                ))}
              </div>
            </div>
          ) : null}
        </section>

        <aside className="md:col-span-4">
          <div className="rounded-3xl border border-border bg-card p-6">
            <div className="text-sm font-semibold">결제 요약</div>
            <div className="mt-4 space-y-2 text-sm">
              <div className="flex items-center justify-between text-muted-foreground">
                <span>상품 합계</span>
                <span>{order.subtotalKRW.toLocaleString("ko-KR")}원</span>
              </div>
              <div className="flex items-center justify-between text-muted-foreground">
                <span>배송비</span>
                <span>{order.shippingKRW.toLocaleString("ko-KR")}원</span>
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-border/70 pt-3">
                <span className="text-sm font-semibold">총 결제</span>
                <span className="text-sm font-semibold">
                  {order.totalKRW.toLocaleString("ko-KR")}원
                </span>
              </div>
            </div>

            <div className="mt-6 grid gap-2">
              {canPayAgain ? (
                <button
                  type="button"
                  onClick={onPayAgain}
                  disabled={paying}
                  className="focus-visible:focus-ring inline-flex h-11 items-center justify-center rounded-full bg-foreground text-sm font-semibold text-background hover:opacity-90 disabled:opacity-40"
                >
                  {paying ? "결제창 여는 중…" : "결제하기(Stripe)"}
                </button>
              ) : null}
              <Link
                href="/account"
                className="focus-visible:focus-ring inline-flex h-11 items-center justify-center rounded-full bg-foreground text-sm font-semibold text-background hover:opacity-90"
              >
                마이페이지 보기
              </Link>
              <Link
                href="/content"
                className="focus-visible:focus-ring inline-flex h-11 items-center justify-center rounded-full border border-border bg-card text-sm font-semibold hover:bg-muted"
              >
                콘텐츠로 돌아가기
              </Link>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}

