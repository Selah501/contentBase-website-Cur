import Link from "next/link";
import { prisma } from "@/lib/server/prisma";
import { upsertProductAction, deleteProductAction } from "@/app/admin/products/actions";

export default async function AdminProductsPage() {
  const rows = await prisma.product.findMany({
    orderBy: [{ updatedAt: "desc" }],
    take: 50,
  });

  return (
    <section className="rounded-3xl border border-border bg-card p-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <div className="text-sm font-semibold">제품 관리</div>
          <p className="mt-1 text-sm text-muted-foreground">
            DB 기반 카탈로그(제품)를 생성/수정/삭제합니다. (P0)
          </p>
        </div>
        <div className="text-xs text-muted-foreground">
          최근 {rows.length.toLocaleString("ko-KR")}건
        </div>
      </div>

      <div className="mt-6 rounded-3xl border border-border bg-background p-5">
        <div className="text-sm font-semibold">새 제품 생성</div>
        <form action={upsertProductAction} className="mt-4 grid gap-3 md:grid-cols-2">
          <label className="grid gap-1">
            <span className="text-xs text-muted-foreground">slug</span>
            <input
              name="slug"
              className="h-11 rounded-2xl border border-border bg-card px-4 text-sm"
              placeholder="focus-kit"
              required
            />
          </label>
          <label className="grid gap-1">
            <span className="text-xs text-muted-foreground">kind</span>
            <select
              name="kind"
              className="h-11 rounded-2xl border border-border bg-card px-4 text-sm"
              defaultValue="디지털"
            >
              <option value="디지털">디지털</option>
              <option value="실물">실물</option>
            </select>
          </label>
          <label className="grid gap-1 md:col-span-2">
            <span className="text-xs text-muted-foreground">title</span>
            <input
              name="title"
              className="h-11 rounded-2xl border border-border bg-card px-4 text-sm"
              placeholder="제품명"
              required
            />
          </label>
          <label className="grid gap-1 md:col-span-2">
            <span className="text-xs text-muted-foreground">summary</span>
            <input
              name="summary"
              className="h-11 rounded-2xl border border-border bg-card px-4 text-sm"
              placeholder="요약"
              required
            />
          </label>
          <label className="grid gap-1">
            <span className="text-xs text-muted-foreground">priceKRW</span>
            <input
              name="priceKRW"
              className="h-11 rounded-2xl border border-border bg-card px-4 text-sm"
              placeholder="29000"
              required
            />
          </label>
          <label className="grid gap-1">
            <span className="text-xs text-muted-foreground">badge(선택)</span>
            <select
              name="badge"
              className="h-11 rounded-2xl border border-border bg-card px-4 text-sm"
              defaultValue=""
            >
              <option value="">없음</option>
              <option value="인기">인기</option>
              <option value="신규">신규</option>
              <option value="할인">할인</option>
            </select>
          </label>
          <label className="grid gap-1 md:col-span-2">
            <span className="text-xs text-muted-foreground">tags (csv)</span>
            <input
              name="tagsCsv"
              className="h-11 rounded-2xl border border-border bg-card px-4 text-sm"
              placeholder="플래너, 템플릿"
            />
          </label>
          <div className="md:col-span-2">
            <button className="focus-visible:focus-ring inline-flex h-11 items-center justify-center rounded-full bg-foreground px-5 text-sm font-semibold text-background hover:opacity-90">
              저장(생성)
            </button>
          </div>
        </form>
      </div>

      <div className="mt-6 grid gap-3">
        {rows.length === 0 ? (
          <div className="rounded-2xl border border-border bg-background p-4 text-sm text-muted-foreground">
            아직 제품이 없습니다.
          </div>
        ) : (
          rows.map((p) => (
            <div
              key={p.slug}
              className="flex flex-col gap-3 rounded-2xl border border-border bg-background p-4 md:flex-row md:items-center md:justify-between"
            >
              <div className="min-w-0">
                <div className="text-sm font-semibold">
                  {p.title}{" "}
                  <span className="text-xs text-muted-foreground">
                    · {p.kind} · {p.priceKRW.toLocaleString("ko-KR")}원
                  </span>
                </div>
                <div className="mt-1 text-xs text-muted-foreground">
                  {p.slug} · 업데이트 {p.updatedAt.toLocaleString("ko-KR")}
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link
                  href={`/admin/products/${p.slug}`}
                  className="focus-visible:focus-ring inline-flex h-9 items-center justify-center rounded-full bg-foreground px-4 text-xs font-semibold text-background hover:opacity-90"
                >
                  수정
                </Link>
                <form action={deleteProductAction}>
                  <input type="hidden" name="slug" value={p.slug} />
                  <button className="focus-visible:focus-ring inline-flex h-9 items-center justify-center rounded-full border border-border bg-card px-4 text-xs font-semibold hover:bg-muted">
                    삭제
                  </button>
                </form>
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
}

