"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useSession } from "next-auth/react";
import { LogoutButton } from "@/components/auth/LogoutButton";
import type { Order } from "@/lib/orders";

type ProgressState = {
  percent: number;
  completed: boolean;
  pointsEarned: number;
  lastUpdatedAt: number;
};

function readProgressForSlug(slug: string): ProgressState | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(`ga_content_progress:${slug}`);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as ProgressState;
  } catch {
    return null;
  }
}

function sumPoints() {
  if (typeof window === "undefined") return 0;
  let total = 0;
  // 콘텐츠 진도 포인트(현재 구현: 완료 시 50)
  const keys = Object.keys(window.localStorage).filter((k) =>
    k.startsWith("ga_content_progress:")
  );
  for (const k of keys) {
    try {
      const p = JSON.parse(window.localStorage.getItem(k) ?? "null") as
        | ProgressState
        | null;
      if (p?.completed) total += Math.max(0, Math.floor(p.pointsEarned ?? 0));
    } catch {}
  }
  return total;
}

export default function AccountPage() {
  const { status, data } = useSession();
  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoaded, setOrdersLoaded] = useState(false);

  useEffect(() => {
    // 로그인한 경우: anon 데이터 자동 귀속(Claim) - 질문 없이 수행
    if (status === "authenticated") {
      fetch("/api/claim", { method: "POST" }).catch(() => {});
    }
  }, [status]);

  useEffect(() => {
    fetch("/api/orders")
      .then(async (res) => {
        if (!res.ok) throw new Error("ORDERS_FETCH_FAILED");
        return (await res.json()) as { orders: Order[] };
      })
      .then((data) => setOrders(data.orders ?? []))
      .catch(() => setOrders([]))
      .finally(() => setOrdersLoaded(true));
  }, []);

  const userLabel =
    data?.user?.name || data?.user?.email || (status === "authenticated" ? "회원" : "익명");

  const points = useMemo(() => {
    // 콘텐츠 완료 보상 + 첫 구매 보상(주문 1건 이상이면 200)
    const base = sumPoints();
    return base + (orders.length > 0 ? 200 : 0);
  }, [orders.length]);
  const completedCount = useMemo(() => {
    if (typeof window === "undefined") return 0;
    const keys = Object.keys(window.localStorage).filter((k) =>
      k.startsWith("ga_content_progress:")
    );
    let n = 0;
    for (const k of keys) {
      try {
        const p = JSON.parse(window.localStorage.getItem(k) ?? "null") as
          | ProgressState
          | null;
        if (p?.completed) n += 1;
      } catch {}
    }
    return n;
  }, []);

  return (
    <main className="container-app py-10">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">마이페이지</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {userLabel} · 주문은 DB, 진도/배지는 아직 로컬(다음 단계에서 DB로 이관)
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/content"
            className="focus-visible:focus-ring rounded-full border border-border bg-card px-4 py-2 text-sm font-semibold hover:bg-muted"
          >
            콘텐츠로
          </Link>
          {status === "authenticated" ? (
            <LogoutButton />
          ) : (
            <Link
              href="/login"
              className="focus-visible:focus-ring rounded-full bg-foreground px-4 py-2 text-sm font-semibold text-background hover:opacity-90"
            >
              로그인
            </Link>
          )}
        </div>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        <div className="rounded-3xl border border-border bg-card p-6">
          <div className="text-xs text-muted-foreground">포인트</div>
          <div className="mt-2 text-2xl font-semibold">
            {points.toLocaleString("ko-KR")}
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            완료 보상 + 첫 구매 보상(데모)
          </p>
        </div>
        <div className="rounded-3xl border border-border bg-card p-6">
          <div className="text-xs text-muted-foreground">완료 배지</div>
          <div className="mt-2 text-2xl font-semibold">{completedCount}</div>
          <p className="mt-2 text-xs text-muted-foreground">
            콘텐츠 완료 처리(85% 이상) 기반
          </p>
        </div>
        <div className="rounded-3xl border border-border bg-card p-6">
          <div className="text-xs text-muted-foreground">주문</div>
          <div className="mt-2 text-2xl font-semibold">
            {ordersLoaded ? orders.length : "…"}
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            실물/디지털 주문 내역
          </p>
        </div>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-12">
        <section className="md:col-span-7">
          <div className="rounded-3xl border border-border bg-card p-6">
            <h2 className="text-sm font-semibold">최근 주문</h2>
            <div className="mt-4 space-y-3">
              {!ordersLoaded ? (
                <div className="rounded-2xl border border-border bg-background p-4 text-sm text-muted-foreground">
                  불러오는 중…
                </div>
              ) : orders.length === 0 ? (
                <div className="rounded-2xl border border-border bg-background p-4 text-sm text-muted-foreground">
                  아직 주문이 없어요. 제품을 구매해보세요.
                </div>
              ) : (
                orders.slice(0, 5).map((o) => (
                  <Link
                    key={o.id}
                    href={`/orders/${o.id}`}
                    className="focus-visible:focus-ring block rounded-2xl border border-border bg-background p-4 hover:bg-muted"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="text-sm font-semibold">
                        {o.items[0]?.title ?? "주문"}{" "}
                        {o.items.length > 1 ? `외 ${o.items.length - 1}건` : ""}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {o.status}
                      </div>
                    </div>
                    <div className="mt-1 text-xs text-muted-foreground">
                      {o.totalKRW.toLocaleString("ko-KR")}원
                    </div>
                  </Link>
                ))
              )}
            </div>
          </div>
        </section>

        <aside className="md:col-span-5">
          <div className="rounded-3xl border border-border bg-card p-6">
            <h2 className="text-sm font-semibold">다음 행동(Trigger)</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              오늘은 “10분”만. 작은 성공을 쌓아야 다음날이 쉬워요.
            </p>
            <div className="mt-4 grid gap-2">
              <Link
                href="/content/deep-work-with-rituals"
                className="focus-visible:focus-ring inline-flex h-11 items-center justify-center rounded-full bg-foreground text-sm font-semibold text-background hover:opacity-90"
              >
                블로그 1개 완료하기
              </Link>
              <Link
                href="/products/focus-kit"
                className="focus-visible:focus-ring inline-flex h-11 items-center justify-center rounded-full border border-border bg-card text-sm font-semibold hover:bg-muted"
              >
                실행 제품 보기(실물)
              </Link>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}

