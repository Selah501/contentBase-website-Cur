import { prisma } from "@/lib/server/prisma";
import {
  updateOrderStatusAction,
  updatePaymentStatusAction,
} from "@/app/admin/orders/actions";

function fmt(ms: number) {
  return new Date(ms).toLocaleString("ko-KR");
}

export default async function AdminOrdersPage() {
  const orders = await prisma.order.findMany({
    include: { items: true },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return (
    <section className="rounded-3xl border border-border bg-card p-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <div className="text-sm font-semibold">주문 관리</div>
          <p className="mt-1 text-sm text-muted-foreground">
            결제/배송 상태를 운영자가 직접 변경할 수 있습니다. (P0)
          </p>
        </div>
        <div className="text-xs text-muted-foreground">
          최근 {orders.length.toLocaleString("ko-KR")}건
        </div>
      </div>

      <div className="mt-6 grid gap-3">
        {orders.length === 0 ? (
          <div className="rounded-2xl border border-border bg-background p-4 text-sm text-muted-foreground">
            아직 주문이 없습니다.
          </div>
        ) : (
          orders.map((o) => (
            <div
              key={o.id}
              className="rounded-2xl border border-border bg-background p-4"
            >
              <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                <div className="min-w-0">
                  <div className="text-sm font-semibold">
                    {o.items[0]?.title ?? "주문"}{" "}
                    {o.items.length > 1 ? `외 ${o.items.length - 1}건` : ""}
                  </div>
                  <div className="mt-1 text-xs text-muted-foreground">
                    {fmt(o.createdAt.getTime())} · {o.id}
                  </div>
                  <div className="mt-2 text-xs text-muted-foreground">
                    합계: {o.totalKRW.toLocaleString("ko-KR")}원 · 결제상태:{" "}
                    <span className="font-semibold text-foreground">
                      {o.paymentStatus}
                    </span>{" "}
                    · 주문상태:{" "}
                    <span className="font-semibold text-foreground">{o.status}</span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <form
                    action={updatePaymentStatusAction.bind(null, {
                      orderId: o.id,
                      paymentStatus: "PAID",
                    })}
                  >
                    <button className="focus-visible:focus-ring rounded-full bg-foreground px-3 py-2 text-xs font-semibold text-background hover:opacity-90">
                      결제완료
                    </button>
                  </form>
                  <form
                    action={updatePaymentStatusAction.bind(null, {
                      orderId: o.id,
                      paymentStatus: "FAILED",
                    })}
                  >
                    <button className="focus-visible:focus-ring rounded-full border border-border bg-card px-3 py-2 text-xs font-semibold hover:bg-muted">
                      결제실패
                    </button>
                  </form>
                  <form
                    action={updatePaymentStatusAction.bind(null, {
                      orderId: o.id,
                      paymentStatus: "REFUNDED",
                    })}
                  >
                    <button className="focus-visible:focus-ring rounded-full border border-border bg-card px-3 py-2 text-xs font-semibold hover:bg-muted">
                      환불
                    </button>
                  </form>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                {[
                  "주문생성",
                  "결제대기",
                  "결제완료",
                  "배송준비",
                  "배송중",
                  "배송완료",
                  "취소",
                ].map((s) => (
                  <form
                    key={s}
                    action={updateOrderStatusAction.bind(null, {
                      orderId: o.id,
                      status: s,
                    })}
                  >
                    <button className="focus-visible:focus-ring rounded-full border border-border bg-card px-3 py-2 text-xs font-semibold hover:bg-muted">
                      {s}
                    </button>
                  </form>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
}

