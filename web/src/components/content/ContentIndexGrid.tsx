"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { ContentItem } from "@/lib/types";

type Stat = { likes: number; comments: number };

export function ContentIndexGrid({ items }: { items: ContentItem[] }) {
  const slugs = useMemo(() => items.map((c) => c.slug), [items]);
  const query = useMemo(
    () => `targetType=content&slugs=${encodeURIComponent(slugs.join(","))}`,
    [slugs]
  );

  const [stats, setStats] = useState<Record<string, Stat>>({});

  useEffect(() => {
    fetch(`/api/social/stats?${query}`)
      .then(async (res) => {
        if (!res.ok) throw new Error("STATS_FAILED");
        return (await res.json()) as { stats: Record<string, Stat> };
      })
      .then((data) => setStats(data.stats ?? {}))
      .catch(() => setStats({}));
  }, [query]);

  return (
    <div className="mt-6 grid gap-4 md:grid-cols-3">
      {items.map((c) => {
        const st = stats[c.slug];
        return (
          <Link
            key={c.slug}
            href={`/content/${c.slug}`}
            className="focus-visible:focus-ring group rounded-3xl border border-border bg-card p-5 hover:bg-muted"
          >
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span className="rounded-full bg-background px-2 py-1">
                {c.kind} · {c.level}
              </span>
              <span>
                {c.ratingAvg.toFixed(1)} · {c.ratingCount}개
              </span>
            </div>
            <div className="mt-3 text-base font-semibold tracking-tight">
              {c.title}
            </div>
            <p className="mt-2 line-clamp-3 text-sm leading-6 text-muted-foreground">
              {c.summary}
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
              {c.tags.slice(0, 4).map((t) => (
                <span
                  key={t}
                  className="rounded-full border border-border bg-background px-2 py-1 text-xs text-muted-foreground"
                >
                  {t}
                </span>
              ))}
            </div>

            <div className="mt-4 flex items-center justify-between gap-3">
              <div className="text-xs text-muted-foreground">
                좋아요 {st?.likes?.toLocaleString("ko-KR") ?? "…"} · 댓글{" "}
                {st?.comments?.toLocaleString("ko-KR") ?? "…"}
              </div>
              <div className="text-sm font-semibold text-muted-foreground group-hover:text-foreground">
                시작하기 →
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
}

