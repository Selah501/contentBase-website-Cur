"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useCart } from "@/components/cart/CartProvider";
import { findProductBySlug } from "@/lib/data";
import { calcCartTotalKRW } from "@/lib/cart";

export default function CartPage() {
  const { cart, itemCount, setQty, remove, clear } = useCart();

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

  return (
    <main className="container-app py-10">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">장바구니</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            클릭 수를 줄이기 위해, 한 화면에서 수량/삭제/결제를 진행합니다.
          </p>
        </div>
        {itemCount ? (
          <button
            type="button"
            onClick={clear}
            className="focus-visible:focus-ring rounded-full border border-border bg-card px-4 py-2 text-sm font-semibold hover:bg-muted"
          >
            비우기
          </button>
        ) : null}
      </div>

      {rows.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-border bg-card p-8">
          <p className="text-sm text-muted-foreground">
            장바구니가 비어 있어요. 제품을 담아보세요.
          </p>
          <div className="mt-5">
            <Link
              href="/products"
              className="focus-visible:focus-ring inline-flex h-11 items-center justify-center rounded-full bg-foreground px-5 text-sm font-semibold text-background hover:opacity-90"
            >
              제품 보러가기
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-8 grid gap-4 md:grid-cols-12">
          <section className="md:col-span-8">
            <div className="rounded-3xl border border-border bg-card p-6">
              <div className="space-y-4">
                {rows.map((r) => (
                  <div
                    key={r!.slug}
                    className="flex flex-col gap-3 rounded-2xl border border-border bg-background p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <div className="text-xs text-muted-foreground">
                        {r!.product.kind}
                      </div>
                      <div className="mt-1 text-sm font-semibold">
                        {r!.product.title}
                      </div>
                      <div className="mt-1 text-xs text-muted-foreground">
                        {r!.product.priceKRW.toLocaleString("ko-KR")}원
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 sm:justify-end">
                      <label className="flex items-center gap-2 text-xs text-muted-foreground">
                        수량
                        <input
                          className="h-10 w-20 rounded-2xl border border-border bg-card px-3 text-sm text-foreground"
                          type="number"
                          min={1}
                          max={99}
                          value={r!.qty}
                          onChange={(e) => setQty(r!.slug, Number(e.target.value))}
                        />
                      </label>

                      <button
                        type="button"
                        onClick={() => remove(r!.slug)}
                        className="focus-visible:focus-ring rounded-full border border-border bg-card px-3 py-2 text-xs font-semibold hover:bg-muted"
                      >
                        삭제
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <aside className="md:col-span-4">
            <div className="rounded-3xl border border-border bg-card p-6">
              <div className="text-sm font-semibold">결제 요약</div>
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

              <Link
                href="/checkout"
                className="focus-visible:focus-ring mt-5 inline-flex h-11 w-full items-center justify-center rounded-full bg-foreground text-sm font-semibold text-background hover:opacity-90"
              >
                주문하기
              </Link>

              <p className="mt-3 text-xs text-muted-foreground">
                실물 포함 시 배송지 입력이 추가됩니다.
              </p>
            </div>
          </aside>
        </div>
      )}
    </main>
  );
}

