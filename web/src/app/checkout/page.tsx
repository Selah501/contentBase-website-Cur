"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useCart } from "@/components/cart/CartProvider";
import { findProductBySlug } from "@/lib/data";
import { calcCartTotalKRW } from "@/lib/cart";
import type { OrderAddress } from "@/lib/orders";

export default function CheckoutPage() {
  const { cart, clear } = useCart();

  const rows = useMemo(() => {
    return cart.items
      .map((it) => {
        const p = findProductBySlug(it.slug);
        if (!p) return null;
        return { ...it, product: p };
      })
      .filter(Boolean);
  }, [cart.items]);

  const subtotal = useMemo(
    () => calcCartTotalKRW(cart, findProductBySlug),
    [cart]
  );
  const hasPhysical = rows.some((r) => r?.product.kind === "실물");
  const shipping = hasPhysical ? 3000 : 0;
  const total = subtotal + shipping;

  const [address, setAddress] = useState<OrderAddress>({
    receiver: "",
    phone: "",
    address1: "",
    address2: "",
    memo: "",
  });

  const canSubmit =
    rows.length > 0 &&
    (!hasPhysical ||
      (address.receiver.trim() &&
        address.phone.trim() &&
        address.address1.trim()));

  const [paying, setPaying] = useState(false);

  const onPay = () => {
    if (!canSubmit) return;
    if (paying) return;
    setPaying(true);

    // DB 전환(Phase 2): 주문은 서버(DB)에 저장하고, 클라이언트는 장바구니만 비움
    fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        cartItems: cart.items,
        address: hasPhysical ? address : undefined,
      }),
    })
      .then(async (res) => {
        if (!res.ok) throw new Error("ORDER_CREATE_FAILED");
        return (await res.json()) as { order: { id: string } };
      })
      .then(async ({ order }) => {
        // Stripe Checkout 세션 생성 → Hosted Checkout으로 리다이렉트
        const res = await fetch("/api/payments/create-checkout-session", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ orderId: order.id }),
        });
        if (!res.ok) throw new Error("CHECKOUT_SESSION_FAILED");
        const data = (await res.json()) as { url?: string };
        if (!data.url) throw new Error("CHECKOUT_URL_MISSING");

        clear();
        window.location.href = data.url;
      })
      .catch(() => {
        // 실패 시에도 UX를 깨지 않게 안내(최소 질문/최소 마찰)
        alert(
          "결제 준비에 실패했어요. 잠시 후 다시 시도하거나(또는 Stripe 키 설정을 확인해주세요)."
        );
      })
      .finally(() => setPaying(false));
  };

  if (rows.length === 0) {
    return (
      <main className="container-app py-10">
        <h1 className="text-2xl font-semibold tracking-tight">체크아웃</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          장바구니가 비어 있어요.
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

  return (
    <main className="container-app py-10">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">체크아웃</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            결제는 Stripe 테스트 결제로 진행됩니다.
          </p>
        </div>
        <Link
          href="/cart"
          className="focus-visible:focus-ring rounded-full border border-border bg-card px-4 py-2 text-sm font-semibold hover:bg-muted"
        >
          장바구니로
        </Link>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-12">
        <section className="md:col-span-8">
          <div className="rounded-3xl border border-border bg-card p-6">
            <h2 className="text-sm font-semibold">주문 상품</h2>
            <div className="mt-4 space-y-3">
              {rows.map((r) => (
                <div
                  key={r!.slug}
                  className="flex items-center justify-between rounded-2xl border border-border bg-background p-4"
                >
                  <div>
                    <div className="text-xs text-muted-foreground">
                      {r!.product.kind} · {r!.qty}개
                    </div>
                    <div className="mt-1 text-sm font-semibold">
                      {r!.product.title}
                    </div>
                  </div>
                  <div className="text-sm font-semibold">
                    {(r!.product.priceKRW * r!.qty).toLocaleString("ko-KR")}원
                  </div>
                </div>
              ))}
            </div>
          </div>

          {hasPhysical ? (
            <div className="mt-4 rounded-3xl border border-border bg-card p-6">
              <h2 className="text-sm font-semibold">배송지</h2>
              <p className="mt-2 text-xs text-muted-foreground">
                최소 입력으로 진행됩니다(Ability: Time/Brain Cycles).
              </p>

              <div className="mt-4 grid gap-3 md:grid-cols-2">
                <label className="grid gap-1">
                  <span className="text-xs text-muted-foreground">수령인</span>
                  <input
                    className="h-11 rounded-2xl border border-border bg-background px-4 text-sm"
                    value={address.receiver}
                    onChange={(e) =>
                      setAddress((a) => ({ ...a, receiver: e.target.value }))
                    }
                    placeholder="홍길동"
                  />
                </label>
                <label className="grid gap-1">
                  <span className="text-xs text-muted-foreground">연락처</span>
                  <input
                    className="h-11 rounded-2xl border border-border bg-background px-4 text-sm"
                    value={address.phone}
                    onChange={(e) =>
                      setAddress((a) => ({ ...a, phone: e.target.value }))
                    }
                    placeholder="010-0000-0000"
                  />
                </label>
                <label className="grid gap-1 md:col-span-2">
                  <span className="text-xs text-muted-foreground">주소</span>
                  <input
                    className="h-11 rounded-2xl border border-border bg-background px-4 text-sm"
                    value={address.address1}
                    onChange={(e) =>
                      setAddress((a) => ({ ...a, address1: e.target.value }))
                    }
                    placeholder="도로명/지번"
                  />
                </label>
                <label className="grid gap-1 md:col-span-2">
                  <span className="text-xs text-muted-foreground">
                    상세주소(선택)
                  </span>
                  <input
                    className="h-11 rounded-2xl border border-border bg-background px-4 text-sm"
                    value={address.address2 ?? ""}
                    onChange={(e) =>
                      setAddress((a) => ({ ...a, address2: e.target.value }))
                    }
                    placeholder="동/호수"
                  />
                </label>
                <label className="grid gap-1 md:col-span-2">
                  <span className="text-xs text-muted-foreground">
                    배송 메모(선택)
                  </span>
                  <input
                    className="h-11 rounded-2xl border border-border bg-background px-4 text-sm"
                    value={address.memo ?? ""}
                    onChange={(e) =>
                      setAddress((a) => ({ ...a, memo: e.target.value }))
                    }
                    placeholder="부재 시 문 앞에 놓아주세요"
                  />
                </label>
              </div>
            </div>
          ) : null}
        </section>

        <aside className="md:col-span-4">
          <div className="rounded-3xl border border-border bg-card p-6">
            <div className="text-sm font-semibold">결제</div>
            <div className="mt-4 space-y-2 text-sm">
              <div className="flex items-center justify-between text-muted-foreground">
                <span>상품 합계</span>
                <span>{subtotal.toLocaleString("ko-KR")}원</span>
              </div>
              <div className="flex items-center justify-between text-muted-foreground">
                <span>배송비</span>
                <span>{shipping.toLocaleString("ko-KR")}원</span>
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-border/70 pt-3">
                <span className="text-sm font-semibold">총 결제</span>
                <span className="text-sm font-semibold">
                  {total.toLocaleString("ko-KR")}원
                </span>
              </div>
            </div>

            <button
              type="button"
              disabled={!canSubmit || paying}
              onClick={onPay}
              className="focus-visible:focus-ring mt-5 h-11 w-full rounded-full bg-foreground text-sm font-semibold text-background disabled:opacity-40"
            >
              {paying ? "결제창 여는 중…" : "Stripe로 결제하기"}
            </button>

            <div className="mt-4 rounded-2xl bg-muted p-4">
              <div className="text-xs text-muted-foreground">Spark</div>
              <div className="mt-1 text-sm font-semibold">
                지금 시작하면, 첫 구매 보상 포인트 +200
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                (보상/포인트는 마이페이지에서 통합 관리로 확장 예정)
              </p>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}

