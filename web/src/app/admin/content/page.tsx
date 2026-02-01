import Link from "next/link";
import { prisma } from "@/lib/server/prisma";
import { upsertContentAction, deleteContentAction } from "@/app/admin/content/actions";

export default async function AdminContentPage() {
  const rows = await prisma.content.findMany({
    orderBy: [{ updatedAt: "desc" }],
    take: 50,
  });

  return (
    <section className="rounded-3xl border border-border bg-card p-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <div className="text-sm font-semibold">콘텐츠 관리</div>
          <p className="mt-1 text-sm text-muted-foreground">
            DB 기반 카탈로그(콘텐츠)를 생성/수정/삭제합니다. (P0)
          </p>
        </div>
        <div className="text-xs text-muted-foreground">
          최근 {rows.length.toLocaleString("ko-KR")}건
        </div>
      </div>

      <div className="mt-6 rounded-3xl border border-border bg-background p-5">
        <div className="text-sm font-semibold">새 콘텐츠 생성</div>
        <p className="mt-1 text-xs text-muted-foreground">
          slug는 영문 소문자/숫자/대시만 권장합니다.
        </p>
        <form action={upsertContentAction} className="mt-4 grid gap-3 md:grid-cols-2">
          <label className="grid gap-1">
            <span className="text-xs text-muted-foreground">slug</span>
            <input
              name="slug"
              className="h-11 rounded-2xl border border-border bg-card px-4 text-sm"
              placeholder="deep-work-with-rituals"
              required
            />
          </label>
          <label className="grid gap-1">
            <span className="text-xs text-muted-foreground">kind</span>
            <select
              name="kind"
              className="h-11 rounded-2xl border border-border bg-card px-4 text-sm"
              defaultValue="BLOG"
            >
              <option value="BLOG">BLOG</option>
              <option value="PDF">PDF</option>
              <option value="VOD">VOD</option>
            </select>
          </label>
          <label className="grid gap-1 md:col-span-2">
            <span className="text-xs text-muted-foreground">title</span>
            <input
              name="title"
              className="h-11 rounded-2xl border border-border bg-card px-4 text-sm"
              placeholder="제목"
              required
            />
          </label>
          <label className="grid gap-1 md:col-span-2">
            <span className="text-xs text-muted-foreground">summary</span>
            <input
              name="summary"
              className="h-11 rounded-2xl border border-border bg-card px-4 text-sm"
              placeholder="요약(짧게)"
              required
            />
          </label>
          <label className="grid gap-1">
            <span className="text-xs text-muted-foreground">level</span>
            <select
              name="level"
              className="h-11 rounded-2xl border border-border bg-card px-4 text-sm"
              defaultValue="입문"
            >
              <option value="입문">입문</option>
              <option value="중급">중급</option>
              <option value="고급">고급</option>
            </select>
          </label>
          <label className="grid gap-1">
            <span className="text-xs text-muted-foreground">publishedAt(선택)</span>
            <input
              name="publishedAt"
              className="h-11 rounded-2xl border border-border bg-card px-4 text-sm"
              placeholder="2026-02-01"
            />
          </label>
          <label className="grid gap-1">
            <span className="text-xs text-muted-foreground">minutes(VOD)</span>
            <input
              name="minutes"
              className="h-11 rounded-2xl border border-border bg-card px-4 text-sm"
              placeholder="62"
            />
          </label>
          <label className="grid gap-1">
            <span className="text-xs text-muted-foreground">pages(PDF)</span>
            <input
              name="pages"
              className="h-11 rounded-2xl border border-border bg-card px-4 text-sm"
              placeholder="38"
            />
          </label>
          <label className="grid gap-1 md:col-span-2">
            <span className="text-xs text-muted-foreground">tags (csv)</span>
            <input
              name="tagsCsv"
              className="h-11 rounded-2xl border border-border bg-card px-4 text-sm"
              placeholder="FBM, 습관, UX"
            />
          </label>
          <label className="grid gap-1 md:col-span-2">
            <span className="text-xs text-muted-foreground">toc (csv)</span>
            <input
              name="tocCsv"
              className="h-11 rounded-2xl border border-border bg-card px-4 text-sm"
              placeholder="챕터1, 챕터2, 챕터3"
            />
          </label>
          <label className="grid gap-1 md:col-span-2">
            <span className="text-xs text-muted-foreground">
              relatedProductSlugs (csv)
            </span>
            <input
              name="relatedProductSlugsCsv"
              className="h-11 rounded-2xl border border-border bg-card px-4 text-sm"
              placeholder="digital-planner-pro, focus-kit"
            />
          </label>
          <label className="grid gap-1 md:col-span-2">
            <span className="text-xs text-muted-foreground">instructor(선택)</span>
            <input
              name="instructor"
              className="h-11 rounded-2xl border border-border bg-card px-4 text-sm"
              placeholder="GA 팀"
            />
          </label>
          <label className="grid gap-1 md:col-span-2">
            <span className="text-xs text-muted-foreground">
              bodyMarkdown (BLOG)
            </span>
            <textarea
              name="bodyMarkdown"
              className="min-h-40 rounded-2xl border border-border bg-card p-4 text-sm"
              placeholder="# 본문..."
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
            아직 콘텐츠가 없습니다.
          </div>
        ) : (
          rows.map((c) => (
            <div
              key={c.slug}
              className="flex flex-col gap-3 rounded-2xl border border-border bg-background p-4 md:flex-row md:items-center md:justify-between"
            >
              <div className="min-w-0">
                <div className="text-sm font-semibold">
                  {c.title}{" "}
                  <span className="text-xs text-muted-foreground">
                    · {c.kind} · {c.level}
                  </span>
                </div>
                <div className="mt-1 text-xs text-muted-foreground">
                  {c.slug} · 업데이트 {c.updatedAt.toLocaleString("ko-KR")}
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link
                  href={`/admin/content/${c.slug}`}
                  className="focus-visible:focus-ring inline-flex h-9 items-center justify-center rounded-full bg-foreground px-4 text-xs font-semibold text-background hover:opacity-90"
                >
                  수정
                </Link>
                <form action={deleteContentAction}>
                  <input type="hidden" name="slug" value={c.slug} />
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

