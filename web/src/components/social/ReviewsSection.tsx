"use client";

import { useEffect, useMemo, useState } from "react";

type Review = {
  id: string;
  createdAt: number;
  rating: number;
  body: string;
};

function formatAgo(ms: number) {
  const diff = Date.now() - ms;
  const min = Math.floor(diff / 60000);
  if (min < 1) return "방금 전";
  if (min < 60) return `${min}분 전`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}시간 전`;
  const day = Math.floor(hr / 24);
  return `${day}일 전`;
}

function Stars({ value }: { value: number }) {
  const v = Math.max(1, Math.min(5, Math.floor(value)));
  return (
    <div className="flex items-center gap-1" aria-label={`별점 ${v}점`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <span key={i} className={i < v ? "text-foreground" : "text-muted-foreground/40"}>
          ★
        </span>
      ))}
    </div>
  );
}

export function ReviewsSection({
  targetType,
  targetSlug,
  title,
}: {
  targetType: "content" | "product";
  targetSlug: string;
  title: string;
}) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(5);
  const [body, setBody] = useState("");

  const query = useMemo(
    () => `targetType=${encodeURIComponent(targetType)}&targetSlug=${encodeURIComponent(targetSlug)}`,
    [targetType, targetSlug]
  );

  useEffect(() => {
    setLoading(true);
    fetch(`/api/reviews?${query}`)
      .then(async (res) => {
        if (!res.ok) throw new Error("FETCH_FAILED");
        return (await res.json()) as { reviews: Review[] };
      })
      .then((data) => setReviews(data.reviews ?? []))
      .catch(() => setReviews([]))
      .finally(() => setLoading(false));
  }, [query]);

  const avg = useMemo(() => {
    if (!reviews.length) return 0;
    const sum = reviews.reduce((s, r) => s + r.rating, 0);
    return Math.round((sum / reviews.length) * 10) / 10;
  }, [reviews]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = body.trim();
    if (!text) return;

    fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ targetType, targetSlug, rating, body: text }),
    })
      .then(async (res) => {
        if (!res.ok) throw new Error("POST_FAILED");
        return (await res.json()) as { review: Review };
      })
      .then(({ review }) => {
        setReviews((prev) => [review, ...prev]);
        setBody("");
      })
      .catch(() => alert("리뷰 등록에 실패했어요. 잠시 후 다시 시도해주세요."));
  };

  return (
    <section className="rounded-3xl border border-border bg-card p-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 className="text-sm font-semibold">리뷰</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            신뢰(사회적 수용)를 쌓아서 다음 행동(구매/시청)을 쉽게 만듭니다.
          </p>
        </div>
        <div className="text-right">
          <div className="text-xs text-muted-foreground">평균</div>
          <div className="mt-1 text-sm font-semibold">
            {avg ? `${avg} / 5.0` : "-"}{" "}
            <span className="text-muted-foreground">({reviews.length})</span>
          </div>
        </div>
      </div>

      <form onSubmit={submit} className="mt-5 rounded-2xl border border-border bg-background p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <span className="text-xs text-muted-foreground">별점</span>
            <select
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
              className="h-10 rounded-2xl border border-border bg-card px-3 text-sm"
              aria-label="별점 선택"
            >
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>
                  {n}점
                </option>
              ))}
            </select>
            <Stars value={rating} />
          </div>
          <button
            type="submit"
            className="focus-visible:focus-ring h-10 rounded-full bg-foreground px-4 text-sm font-semibold text-background hover:opacity-90"
          >
            리뷰 등록
          </button>
        </div>
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          className="mt-3 min-h-[44px] w-full rounded-2xl border border-border bg-card px-4 py-3 text-sm leading-6"
          placeholder={`${title}에서 가장 좋았던 점은? (최대 800자)`}
          maxLength={800}
          required
        />
        <div className="mt-2 text-right text-xs text-muted-foreground">
          {Math.min(800, body.length)}/800
        </div>
      </form>

      <div className="mt-5 space-y-3">
        {loading ? (
          <div className="rounded-2xl border border-border bg-background p-4 text-sm text-muted-foreground">
            불러오는 중…
          </div>
        ) : reviews.length === 0 ? (
          <div className="rounded-2xl border border-border bg-background p-4 text-sm text-muted-foreground">
            아직 리뷰가 없어요. 첫 리뷰로 신뢰를 만들어주세요.
          </div>
        ) : (
          reviews.map((r) => (
            <article key={r.id} className="rounded-2xl border border-border bg-background p-4">
              <div className="flex items-center justify-between gap-3">
                <Stars value={r.rating} />
                <div className="text-xs text-muted-foreground">{formatAgo(r.createdAt)}</div>
              </div>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-6">{r.body}</p>
            </article>
          ))
        )}
      </div>
    </section>
  );
}

