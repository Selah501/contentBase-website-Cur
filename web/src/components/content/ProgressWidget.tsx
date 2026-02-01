 "use client";

import { useEffect, useMemo, useState } from "react";

type ProgressState = {
  percent: number; // 0~100
  completed: boolean;
  pointsEarned: number;
  lastUpdatedAt: number; // epoch ms
};

function clampPercent(n: number) {
  return Math.max(0, Math.min(100, Math.round(n)));
}

function storageKey(slug: string) {
  return `ga_content_progress:${slug}`;
}

function readProgress(slug: string): ProgressState {
  if (typeof window === "undefined") {
    return { percent: 0, completed: false, pointsEarned: 0, lastUpdatedAt: 0 };
  }
  const raw = window.localStorage.getItem(storageKey(slug));
  if (!raw) {
    return { percent: 0, completed: false, pointsEarned: 0, lastUpdatedAt: 0 };
  }
  try {
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    return {
      percent: clampPercent(parsed.percent ?? 0),
      completed: Boolean(parsed.completed ?? false),
      pointsEarned: Math.max(0, Math.floor(parsed.pointsEarned ?? 0)),
      lastUpdatedAt: Math.max(0, Math.floor(parsed.lastUpdatedAt ?? 0)),
    };
  } catch {
    return { percent: 0, completed: false, pointsEarned: 0, lastUpdatedAt: 0 };
  }
}

function writeProgress(slug: string, state: ProgressState) {
  window.localStorage.setItem(storageKey(slug), JSON.stringify(state));
}

export function ProgressWidget({
  slug,
  title,
  mode,
}: {
  slug: string;
  title: string;
  mode: "SCROLL" | "TIME";
}) {
  const initial = useMemo(() => readProgress(slug), [slug]);
  const [progress, setProgress] = useState<ProgressState>(initial);

  useEffect(() => {
    setProgress(readProgress(slug));
  }, [slug]);

  // BLOG: 스크롤 기반 진도
  useEffect(() => {
    if (mode !== "SCROLL") return;

    const onScroll = () => {
      const doc = document.documentElement;
      const scrollTop = doc.scrollTop;
      const scrollHeight = doc.scrollHeight;
      const clientHeight = doc.clientHeight;

      const maxScroll = Math.max(1, scrollHeight - clientHeight);
      const percent = clampPercent((scrollTop / maxScroll) * 100);

      setProgress((prev) => {
        const next: ProgressState = {
          ...prev,
          percent: Math.max(prev.percent, percent),
          lastUpdatedAt: Date.now(),
        };
        writeProgress(slug, next);
        return next;
      });
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [mode, slug]);

  const canComplete = progress.percent >= 85 && !progress.completed;

  const markComplete = () => {
    setProgress((prev) => {
      const points = Math.max(prev.pointsEarned, 50);
      const next: ProgressState = {
        ...prev,
        completed: true,
        percent: Math.max(prev.percent, 100),
        pointsEarned: points,
        lastUpdatedAt: Date.now(),
      };
      writeProgress(slug, next);
      return next;
    });
  };

  return (
    <div className="rounded-3xl border border-border bg-card p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="text-xs text-muted-foreground">학습 진도</div>
          <div className="mt-1 text-sm font-semibold">{title}</div>
        </div>
        {progress.completed ? (
          <span className="shrink-0 rounded-full bg-foreground px-3 py-1 text-xs font-semibold text-background">
            완료
          </span>
        ) : (
          <span className="shrink-0 rounded-full bg-muted px-3 py-1 text-xs font-semibold">
            진행중
          </span>
        )}
      </div>

      <div className="mt-4">
        <div
          className="h-2 w-full rounded-full bg-muted"
          role="progressbar"
          aria-label="진도율"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress.percent}
        >
          <div
            className="h-2 rounded-full bg-foreground transition-[width]"
            style={{ width: `${progress.percent}%` }}
          />
        </div>
        <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
          <span>{progress.percent}%</span>
          <span>
            {progress.completed ? `포인트 +${progress.pointsEarned}` : "완료하면 포인트 +50"}
          </span>
        </div>
      </div>

      <div className="mt-5 grid gap-2">
        {progress.completed ? (
          <div className="rounded-2xl bg-muted p-4">
            <div className="text-xs text-muted-foreground">보상(Pleasure)</div>
            <div className="mt-1 text-sm font-semibold">
              “첫 실행” 배지 + 포인트 {progress.pointsEarned}
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              다음 단계에서 계정/마이페이지/배지 시스템으로 확장합니다.
            </p>
          </div>
        ) : (
          <button
            type="button"
            onClick={markComplete}
            disabled={!canComplete}
            className="focus-visible:focus-ring h-11 rounded-full bg-foreground text-sm font-semibold text-background disabled:opacity-40"
          >
            완료 처리하기
            <span className="ml-2 text-xs font-medium opacity-80">
              (85% 이상부터)
            </span>
          </button>
        )}

        <div className="rounded-2xl border border-border bg-background p-4">
          <div className="text-xs text-muted-foreground">다음 행동(Trigger)</div>
          <div className="mt-1 text-sm font-semibold">
            오늘은 10분만 — 체크리스트 1개 완료
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            복잡한 계획보다 “다음 한 걸음”이 지속을 만듭니다.
          </p>
        </div>
      </div>
    </div>
  );
}

