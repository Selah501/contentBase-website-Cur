"use client";

import { useRouter } from "next/navigation";
import type { Product } from "@/lib/types";
import { useCart } from "@/components/cart/CartProvider";

export function ProductPurchaseBox({ product }: { product: Product }) {
  const router = useRouter();
  const { add } = useCart();

  const onAddToCart = () => {
    add(product.slug, 1);
  };

  const onBuyNow = () => {
    add(product.slug, 1);
    router.push("/checkout");
  };

  return (
    <div className="rounded-3xl border border-border bg-card p-6">
      <div className="text-xs text-muted-foreground">가격</div>
      <div className="mt-2 text-xl font-semibold">
        {product.priceKRW.toLocaleString("ko-KR")}원
      </div>

      <div className="mt-2 text-xs text-muted-foreground">
        {product.kind === "디지털"
          ? "결제 후 즉시 다운로드(초기 MVP는 데모 방식)"
          : "실물 배송(초기 MVP는 배송지 입력까지)"}
      </div>

      <div className="mt-4 grid gap-2">
        <button
          type="button"
          onClick={onAddToCart}
          className="focus-visible:focus-ring h-11 rounded-full bg-foreground text-sm font-semibold text-background hover:opacity-90"
        >
          장바구니 담기
        </button>
        <button
          type="button"
          onClick={onBuyNow}
          className="focus-visible:focus-ring h-11 rounded-full border border-border bg-card text-sm font-semibold hover:bg-muted"
        >
          바로 구매
        </button>
      </div>

      <div className="mt-5 rounded-2xl bg-muted p-4">
        <div className="text-xs text-muted-foreground">다음 행동(Trigger)</div>
        <div className="mt-1 text-sm font-semibold">
          오늘은 10분만 — 템플릿 1개 적용하기
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          “지금”이 가장 쉬운 시작 지점이에요.
        </p>
      </div>
    </div>
  );
}

