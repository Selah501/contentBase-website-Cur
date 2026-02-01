import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/server/prisma";
import { upsertChallengeAction } from "@/app/admin/challenges/actions";

export default async function AdminChallengeEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const c = await prisma.challenge.findUnique({ where: { id } });
  if (!c) return notFound();

  return (
    <section className="rounded-3xl border border-border bg-card p-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <div className="text-sm font-semibold">챌린지 수정</div>
          <p className="mt-1 text-sm text-muted-foreground">{c.id}</p>
        </div>
        <Link
          href="/admin/challenges"
          className="focus-visible:focus-ring rounded-full border border-border bg-card px-4 py-2 text-sm font-semibold hover:bg-muted"
        >
          목록으로
        </Link>
      </div>

      <form action={upsertChallengeAction} className="mt-6 grid gap-3 md:grid-cols-2">
        <input type="hidden" name="id" value={c.id} />
        <label className="grid gap-1">
          <span className="text-xs text-muted-foreground">days</span>
          <input
            name="days"
            defaultValue={c.days}
            className="h-11 rounded-2xl border border-border bg-background px-4 text-sm"
            required
          />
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
          <span className="text-xs text-muted-foreground">subtitle</span>
          <input
            name="subtitle"
            defaultValue={c.subtitle}
            className="h-11 rounded-2xl border border-border bg-background px-4 text-sm"
            required
          />
        </label>
        <label className="grid gap-1 md:col-span-2">
          <span className="text-xs text-muted-foreground">spark</span>
          <input
            name="spark"
            defaultValue={c.spark}
            className="h-11 rounded-2xl border border-border bg-background px-4 text-sm"
            required
          />
        </label>
        <div className="md:col-span-2 flex flex-wrap gap-2">
          <button className="focus-visible:focus-ring inline-flex h-11 items-center justify-center rounded-full bg-foreground px-5 text-sm font-semibold text-background hover:opacity-90">
            저장
          </button>
          <Link
            href="/community/challenges"
            className="focus-visible:focus-ring inline-flex h-11 items-center justify-center rounded-full border border-border bg-card px-5 text-sm font-semibold hover:bg-muted"
          >
            사이트에서 보기
          </Link>
        </div>
      </form>
    </section>
  );
}

