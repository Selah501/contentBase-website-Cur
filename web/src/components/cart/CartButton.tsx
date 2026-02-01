"use client";

import Link from "next/link";
import { useCart } from "@/components/cart/CartProvider";

export function CartButton() {
  const { itemCount } = useCart();

  return (
    <Link
      href="/cart"
      className="focus-visible:focus-ring relative inline-flex h-10 items-center justify-center rounded-full border border-border bg-card px-3 text-sm font-semibold hover:bg-muted"
      aria-label="장바구니"
    >
      장바구니
      {itemCount > 0 ? (
        <span className="ml-2 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-foreground px-1 text-[11px] font-semibold text-background">
          {itemCount}
        </span>
      ) : null}
    </Link>
  );
}

