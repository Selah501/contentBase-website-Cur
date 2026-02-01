import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/server/prisma";
import { upsertProductAction } from "@/app/admin/products/actions";

function parseJsonArray(raw: string | null) {
  if (!raw) return [];
  try {
    const v = JSON.parse(raw) as unknown;
    return Array.isArray(v) ? (v.filter((x) => typeof x === "string") as string[]) : [];
  } catch {
    return [];
  }
}

export default async function AdminProductEditPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const p = await prisma.product.findUnique({ where: { slug } });
  if (!p) return notFound();

  const tagsCsv = parseJsonArray(p.tagsJson).join(", ");

  return (
    <section className="rounded-3xl border border-border bg-card p-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <div className="text-sm font-semibold">제품 수정</div>
          <p className="mt-1 text-sm text-muted-foreground">{p.slug}</p>
        </div>
        <Link
          href="/admin/products"
          className="focus-visible:focus-ring rounded-full border border-border bg-card px-4 py-2 text-sm font-semibold hover:bg-muted"
        >
          목록으로
        </Link>
      </div>

      <form action={upsertProductAction} className="mt-6 grid gap-3 md:grid-cols-2">
        <input type="hidden" name="slug" value={p.slug} />
        <label className="grid gap-1">
          <span className="text-xs text-muted-foreground">kind</span>
          <select
            name="kind"
            className="h-11 rounded-2xl border border-border bg-background px-4 text-sm"
            defaultValue={p.kind}
          >
            <option value="디지털">디지털</option>
            <option value="실물">실물</option>
          </select>
        </label>
        <label className="grid gap-1">
          <span className="text-xs text-muted-foreground">badge(선택)</span>
          <select
            name="badge"
            className="h-11 rounded-2xl border border-border bg-background px-4 text-sm"
            defaultValue={p.badge ?? ""}
          >
            <option value="">없음</option>
            <option value="인기">인기</option>
            <option value="신규">신규</option>
            <option value="할인">할인</option>
          </select>
        </label>
        <label className="grid gap-1 md:col-span-2">
          <span className="text-xs text-muted-foreground">title</span>
          <input
            name="title"
            defaultValue={p.title}
            className="h-11 rounded-2xl border border-border bg-background px-4 text-sm"
            required
          />
        </label>
        <label className="grid gap-1 md:col-span-2">
          <span className="text-xs text-muted-foreground">summary</span>
          <input
            name="summary"
            defaultValue={p.summary}
            className="h-11 rounded-2xl border border-border bg-background px-4 text-sm"
            required
          />
        </label>
        <label className="grid gap-1">
          <span className="text-xs text-muted-foreground">priceKRW</span>
          <input
            name="priceKRW"
            defaultValue={p.priceKRW}
            className="h-11 rounded-2xl border border-border bg-background px-4 text-sm"
            required
          />
        </label>
        <label className="grid gap-1 md:col-span-2">
          <span className="text-xs text-muted-foreground">tags (csv)</span>
          <input
            name="tagsCsv"
            defaultValue={tagsCsv}
            className="h-11 rounded-2xl border border-border bg-background px-4 text-sm"
          />
        </label>
        <div className="md:col-span-2 flex flex-wrap gap-2">
          <button className="focus-visible:focus-ring inline-flex h-11 items-center justify-center rounded-full bg-foreground px-5 text-sm font-semibold text-background hover:opacity-90">
            저장
          </button>
          <Link
            href={`/products/${p.slug}`}
            className="focus-visible:focus-ring inline-flex h-11 items-center justify-center rounded-full border border-border bg-card px-5 text-sm font-semibold hover:bg-muted"
          >
            사이트에서 보기
          </Link>
        </div>
      </form>
    </section>
  );
}

