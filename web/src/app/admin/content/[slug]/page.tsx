import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/server/prisma";
import { upsertContentAction } from "@/app/admin/content/actions";

function parseJsonArray(raw: string | null) {
  if (!raw) return [];
  try {
    const v = JSON.parse(raw) as unknown;
    return Array.isArray(v) ? (v.filter((x) => typeof x === "string") as string[]) : [];
  } catch {
    return [];
  }
}

export default async function AdminContentEditPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const c = await prisma.content.findUnique({ where: { slug } });
  if (!c) return notFound();

  const tagsCsv = parseJsonArray(c.tagsJson).join(", ");
  const tocCsv = parseJsonArray(c.tocJson).join(", ");
  const relatedCsv = parseJsonArray(c.relatedProductSlugsJson).join(", ");
  const publishedAt =
    c.publishedAt ? c.publishedAt.toISOString().slice(0, 10) : "";

  return (
    <section className="rounded-3xl border border-border bg-card p-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <div className="text-sm font-semibold">콘텐츠 수정</div>
          <p className="mt-1 text-sm text-muted-foreground">{c.slug}</p>
        </div>
        <Link
          href="/admin/content"
          className="focus-visible:focus-ring rounded-full border border-border bg-card px-4 py-2 text-sm font-semibold hover:bg-muted"
        >
          목록으로
        </Link>
      </div>

      <form action={upsertContentAction} className="mt-6 grid gap-3 md:grid-cols-2">
        <input type="hidden" name="slug" value={c.slug} />
        <label className="grid gap-1">
          <span className="text-xs text-muted-foreground">kind</span>
          <select
            name="kind"
            className="h-11 rounded-2xl border border-border bg-background px-4 text-sm"
            defaultValue={c.kind}
          >
            <option value="BLOG">BLOG</option>
            <option value="PDF">PDF</option>
            <option value="VOD">VOD</option>
          </select>
        </label>
        <label className="grid gap-1">
          <span className="text-xs text-muted-foreground">level</span>
          <select
            name="level"
            className="h-11 rounded-2xl border border-border bg-background px-4 text-sm"
            defaultValue={c.level}
          >
            <option value="입문">입문</option>
            <option value="중급">중급</option>
            <option value="고급">고급</option>
          </select>
        </label>
        <label className="grid gap-1 md:col-span-2">
          <span className="text-xs text-muted-foreground">title</span>
          <input
            name="title"
            defaultValue={c.title}
            className="h-11 rounded-2xl border border-border bg-background px-4 text-sm"
            required
          />
        </label>
        <label className="grid gap-1 md:col-span-2">
          <span className="text-xs text-muted-foreground">summary</span>
          <input
            name="summary"
            defaultValue={c.summary}
            className="h-11 rounded-2xl border border-border bg-background px-4 text-sm"
            required
          />
        </label>
        <label className="grid gap-1">
          <span className="text-xs text-muted-foreground">publishedAt(선택)</span>
          <input
            name="publishedAt"
            defaultValue={publishedAt}
            className="h-11 rounded-2xl border border-border bg-background px-4 text-sm"
          />
        </label>
        <label className="grid gap-1">
          <span className="text-xs text-muted-foreground">minutes(VOD)</span>
          <input
            name="minutes"
            defaultValue={c.minutes ?? ""}
            className="h-11 rounded-2xl border border-border bg-background px-4 text-sm"
          />
        </label>
        <label className="grid gap-1">
          <span className="text-xs text-muted-foreground">pages(PDF)</span>
          <input
            name="pages"
            defaultValue={c.pages ?? ""}
            className="h-11 rounded-2xl border border-border bg-background px-4 text-sm"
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
        <label className="grid gap-1 md:col-span-2">
          <span className="text-xs text-muted-foreground">toc (csv)</span>
          <input
            name="tocCsv"
            defaultValue={tocCsv}
            className="h-11 rounded-2xl border border-border bg-background px-4 text-sm"
          />
        </label>
        <label className="grid gap-1 md:col-span-2">
          <span className="text-xs text-muted-foreground">relatedProductSlugs (csv)</span>
          <input
            name="relatedProductSlugsCsv"
            defaultValue={relatedCsv}
            className="h-11 rounded-2xl border border-border bg-background px-4 text-sm"
          />
        </label>
        <label className="grid gap-1 md:col-span-2">
          <span className="text-xs text-muted-foreground">instructor(선택)</span>
          <input
            name="instructor"
            defaultValue={c.instructor ?? ""}
            className="h-11 rounded-2xl border border-border bg-background px-4 text-sm"
          />
        </label>
        <label className="grid gap-1 md:col-span-2">
          <span className="text-xs text-muted-foreground">bodyMarkdown (BLOG)</span>
          <textarea
            name="bodyMarkdown"
            defaultValue={c.bodyMarkdown ?? ""}
            className="min-h-56 rounded-2xl border border-border bg-background p-4 text-sm"
          />
        </label>
        <div className="md:col-span-2 flex flex-wrap gap-2">
          <button className="focus-visible:focus-ring inline-flex h-11 items-center justify-center rounded-full bg-foreground px-5 text-sm font-semibold text-background hover:opacity-90">
            저장
          </button>
          <Link
            href={`/content/${c.slug}`}
            className="focus-visible:focus-ring inline-flex h-11 items-center justify-center rounded-full border border-border bg-card px-5 text-sm font-semibold hover:bg-muted"
          >
            사이트에서 보기
          </Link>
        </div>
      </form>
    </section>
  );
}

