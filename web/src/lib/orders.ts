import type { Product } from "@/lib/types";
import type { CartItem } from "@/lib/cart";

export type OrderAddress = {
  receiver: string;
  phone: string;
  address1: string;
  address2?: string;
  memo?: string;
};

export type OrderItem = {
  slug: string;
  qty: number;
  unitPriceKRW: number;
  kind: "디지털" | "실물";
  title: string;
};

export type Order = {
  id: string;
  createdAt: number;
  items: OrderItem[];
  subtotalKRW: number;
  shippingKRW: number;
  totalKRW: number;
  status:
    | "주문생성"
    | "결제대기"
    | "결제완료"
    | "배송준비"
    | "배송중"
    | "배송완료"
    | "취소";
  paymentStatus?: "UNPAID" | "PAID" | "FAILED" | "REFUNDED";
  checkoutSessionId?: string;
  address?: OrderAddress; // 실물 포함 시
  digitalDownloads?: { slug: string; label: string }[]; // 디지털 포함 시(데모)
};

const ORDERS_KEY = "ga_orders_v1";

export function readOrders(): Order[] {
  if (typeof window === "undefined") return [];
  const raw = window.localStorage.getItem(ORDERS_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed as Order[];
  } catch {
    return [];
  }
}

export function writeOrders(next: Order[]) {
  window.localStorage.setItem(ORDERS_KEY, JSON.stringify(next));
}

export function createOrderFromCart(args: {
  cartItems: CartItem[];
  productBySlug: (slug: string) => Product | undefined;
  address?: OrderAddress;
}): Order {
  const items: OrderItem[] = args.cartItems
    .map((ci) => {
      const p = args.productBySlug(ci.slug);
      if (!p) return null;
      return {
        slug: p.slug,
        qty: ci.qty,
        unitPriceKRW: p.priceKRW,
        kind: p.kind,
        title: p.title,
      } as OrderItem;
    })
    .filter((x): x is OrderItem => Boolean(x));

  const subtotal = items.reduce((sum, it) => sum + it.unitPriceKRW * it.qty, 0);
  const hasPhysical = items.some((it) => it.kind === "실물");
  const shipping = hasPhysical ? 3000 : 0;
  const total = subtotal + shipping;

  const digitalDownloads = items
    .filter((it) => it.kind === "디지털")
    .map((it) => ({
      slug: it.slug,
      label: `${it.title} 다운로드(데모)`,
    }));

  const id =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `order_${Date.now()}`;

  return {
    id,
    createdAt: Date.now(),
    items,
    subtotalKRW: subtotal,
    shippingKRW: shipping,
    totalKRW: total,
    status: "결제대기",
    paymentStatus: "UNPAID",
    address: hasPhysical ? args.address : undefined,
    digitalDownloads: digitalDownloads.length ? digitalDownloads : undefined,
  };
}

