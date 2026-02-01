import type { Product } from "@/lib/types";

export type CartItem = {
  slug: string;
  qty: number;
};

export type CartState = {
  items: CartItem[];
  updatedAt: number;
};

export const CART_KEY = "ga_cart_v1";

export function readCart(): CartState {
  if (typeof window === "undefined") return { items: [], updatedAt: 0 };
  const raw = window.localStorage.getItem(CART_KEY);
  if (!raw) return { items: [], updatedAt: 0 };
  try {
    const parsed = JSON.parse(raw) as Partial<CartState>;
    const items =
      Array.isArray(parsed.items) && parsed.items.length
        ? parsed.items
            .map((i) => i as Partial<CartItem>)
            .filter((i) => typeof i.slug === "string")
            .map((i) => ({
              slug: i.slug as string,
              qty: Math.max(1, Math.min(99, Math.floor(i.qty ?? 1))),
            }))
        : [];
    return { items, updatedAt: Math.max(0, Number(parsed.updatedAt ?? 0)) };
  } catch {
    return { items: [], updatedAt: 0 };
  }
}

export function writeCart(next: CartState) {
  window.localStorage.setItem(
    CART_KEY,
    JSON.stringify({ ...next, updatedAt: Date.now() })
  );
}

export function countCartItems(cart: CartState) {
  return cart.items.reduce((sum, it) => sum + it.qty, 0);
}

export function calcCartTotalKRW(
  cart: CartState,
  productBySlug: (slug: string) => Product | undefined
) {
  return cart.items.reduce((sum, it) => {
    const p = productBySlug(it.slug);
    if (!p) return sum;
    return sum + p.priceKRW * it.qty;
  }, 0);
}

