import Link from "next/link";
import { prisma } from "@/lib/server/prisma";

export default async function AdminHomePage() {
  const [orderCount, unpaidCount] = await Promise.all([
    prisma.order.count(),
    prisma.order.count({ where: { paymentStatus: "UNPAID" } }),
  ]);

  return (
    <section className="rounded-3xl border border-border bg-card p-6">
      <div className="text-sm font-semibold">관리자 대시보드</div>
      <p className="mt-2 text-sm text-muted-foreground">
        지금은 P0 우선순위로 “주문/결제/배송 상태”부터 운영 가능하게 만드는 중입니다.
      </p>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-border bg-background p-4">
          <div className="text-xs text-muted-foreground">총 주문</div>
          <div className="mt-1 text-2xl font-semibold">
            {orderCount.toLocaleString("ko-KR")}
          </div>
        </div>
        <div className="rounded-2xl border border-border bg-background p-4">
          <div className="text-xs text-muted-foreground">미결제</div>
          <div className="mt-1 text-2xl font-semibold">
            {unpaidCount.toLocaleString("ko-KR")}
          </div>
        </div>
        <div className="rounded-2xl border border-border bg-background p-4">
          <div className="text-xs text-muted-foreground">바로가기</div>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link
              href="/admin/orders"
              className="focus-visible:focus-ring rounded-full bg-foreground px-4 py-2 text-sm font-semibold text-background hover:opacity-90"
            >
              주문 관리
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

