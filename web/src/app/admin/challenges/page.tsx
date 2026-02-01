import Link from "next/link";
import { prisma } from "@/lib/server/prisma";
import {
  upsertChallengeAction,
  deleteChallengeAction,
} from "@/app/admin/challenges/actions";

export default async function AdminChallengesPage() {
  const rows = await prisma.challenge.findMany({
    orderBy: [{ days: "asc" }],
    take: 50,
  });

  return (
    <section className="rounded-3xl border border-border bg-card p-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <div className="text-sm font-semibold">챌린지 관리</div>
          <p className="mt-1 text-sm text-muted-foreground">
            DB 기반 카탈로그(챌린지)를 생성/수정/삭제합니다. (P0)
          </p>
        </div>
        <div className="text-xs text-muted-foreground">
          {rows.length.toLocaleString("ko-KR")}개
        </div>
      </div>

      <div className="mt-6 rounded-3xl border border-border bg-background p-5">
        <div className="text-sm font-semibold">새 챌린지 생성</div>
        <form action={upsertChallengeAction} className="mt-4 grid gap-3 md:grid-cols-2">
          <label className="grid gap-1">
            <span className="text-xs text-muted-foreground">id</span>
            <input
              name="id"
              className="h-11 rounded-2xl border border-border bg-card px-4 text-sm"
              placeholder="starter-7days"
              required
            />
          </label>
          <label className="grid gap-1">
            <span className="text-xs text-muted-foreground">days</span>
            <input
              name="days"
              className="h-11 rounded-2xl border border-border bg-card px-4 text-sm"
              placeholder="7"
              required
            />
          </label>
          <label className="grid gap-1 md:col-span-2">
            <span className="text-xs text-muted-foreground">title</span>
            <input
              name="title"
              className="h-11 rounded-2xl border border-border bg-card px-4 text-sm"
              placeholder="7일 스타터: 하루 10분"
              required
            />
          </label>
          <label className="grid gap-1 md:col-span-2">
            <span className="text-xs text-muted-foreground">subtitle</span>
            <input
              name="subtitle"
              className="h-11 rounded-2xl border border-border bg-card px-4 text-sm"
              placeholder="작은 성공(보상)을 쌓는 가장 빠른 루트"
              required
            />
          </label>
          <label className="grid gap-1 md:col-span-2">
            <span className="text-xs text-muted-foreground">spark</span>
            <input
              name="spark"
              className="h-11 rounded-2xl border border-border bg-card px-4 text-sm"
              placeholder="오늘 시작하면, 7일 후 ‘완주 배지’가 생깁니다."
              required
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
            아직 챌린지가 없습니다.
          </div>
        ) : (
          rows.map((c) => (
            <div
              key={c.id}
              className="flex flex-col gap-3 rounded-2xl border border-border bg-background p-4 md:flex-row md:items-center md:justify-between"
            >
              <div className="min-w-0">
                <div className="text-sm font-semibold">
                  {c.title}{" "}
                  <span className="text-xs text-muted-foreground">
                    · {c.days}일
                  </span>
                </div>
                <div className="mt-1 text-xs text-muted-foreground">
                  {c.id}
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link
                  href={`/admin/challenges/${c.id}`}
                  className="focus-visible:focus-ring inline-flex h-9 items-center justify-center rounded-full bg-foreground px-4 text-xs font-semibold text-background hover:opacity-90"
                >
                  수정
                </Link>
                <form action={deleteChallengeAction}>
                  <input type="hidden" name="id" value={c.id} />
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

