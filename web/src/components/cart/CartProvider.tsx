"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { countCartItems, readCart, type CartState, writeCart } from "@/lib/cart";

type CartApi = {
  cart: CartState;
  itemCount: number;
  setQty: (slug: string, qty: number) => void;
  add: (slug: string, qty?: number) => void;
  remove: (slug: string) => void;
  clear: () => void;
};

const CartContext = createContext<CartApi | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartState>({ items: [], updatedAt: 0 });

  useEffect(() => {
    setCart(readCart());
  }, []);

  // 탭 간 동기화
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== "ga_cart_v1") return;
      setCart(readCart());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const api = useMemo<CartApi>(() => {
    const persist = (next: CartState) => {
      setCart(next);
      writeCart(next);
    };

    return {
      cart,
      itemCount: countCartItems(cart),
      setQty: (slug, qty) => {
        const n = Math.max(1, Math.min(99, Math.floor(qty)));
        const next: CartState = {
          ...cart,
          items: cart.items.map((it) => (it.slug === slug ? { ...it, qty: n } : it)),
        };
        persist(next);
      },
      add: (slug, qty = 1) => {
        const n = Math.max(1, Math.min(99, Math.floor(qty)));
        const exists = cart.items.find((it) => it.slug === slug);
        const next: CartState = exists
          ? {
              ...cart,
              items: cart.items.map((it) =>
                it.slug === slug
                  ? { ...it, qty: Math.min(99, it.qty + n) }
                  : it
              ),
            }
          : { ...cart, items: [...cart.items, { slug, qty: n }] };
        persist(next);
      },
      remove: (slug) => {
        const next: CartState = {
          ...cart,
          items: cart.items.filter((it) => it.slug !== slug),
        };
        persist(next);
      },
      clear: () => persist({ items: [], updatedAt: Date.now() }),
    };
  }, [cart]);

  return <CartContext.Provider value={api}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within CartProvider");
  }
  return ctx;
}

