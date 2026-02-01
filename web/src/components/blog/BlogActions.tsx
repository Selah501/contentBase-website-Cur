"use client";

import { useEffect, useMemo, useState } from "react";

type LikeState = { liked: boolean; count: number };

export function BlogActions({
  slug,
  title,
}: {
  slug: string;
  title: string;
}) {
  const initial = useMemo<LikeState>(() => ({ liked: false, count: 0 }), []);
  const [like, setLike] = useState<LikeState>(initial);
  const [copied, setCopied] = useState(false);
  const [loadingLike, setLoadingLike] = useState(false);

  useEffect(() => {
    fetch(
      `/api/likes?targetType=content&targetSlug=${encodeURIComponent(slug)}`
    )
      .then(async (res) => {
        if (!res.ok) throw new Error("FETCH_FAILED");
        return (await res.json()) as LikeState;
      })
      .then((data) => setLike({ liked: data.liked, count: data.count }))
      .catch(() => {});
  }, [slug]);

  const onToggleLike = () => {
    if (loadingLike) return;
    setLoadingLike(true);
    // 낙관적 업데이트
    setLike((prev) => ({
      liked: !prev.liked,
      count: Math.max(0, prev.count + (prev.liked ? -1 : 1)),
    }));
    fetch("/api/likes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ targetType: "content", targetSlug: slug, action: "toggle" }),
    })
      .then(async (res) => {
        if (!res.ok) throw new Error("TOGGLE_FAILED");
        return (await res.json()) as LikeState;
      })
      .then((data) => setLike({ liked: data.liked, count: data.count }))
      .catch(() => {
        // 실패하면 서버값을 다시 가져와서 복구
        fetch(`/api/likes?targetType=content&targetSlug=${encodeURIComponent(slug)}`)
          .then(async (res) => (await res.json()) as LikeState)
          .then((data) => setLike({ liked: data.liked, count: data.count }))
          .catch(() => {});
        alert("좋아요 처리에 실패했어요. 잠시 후 다시 시도해주세요.");
      })
      .finally(() => setLoadingLike(false));
  };

  const onShare = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title, text: title, url });
        return;
      }
    } catch {
      // 사용자가 공유를 취소한 경우도 여기로 올 수 있음(무시)
    }

    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1200);
    } catch {
      // clipboard 불가하면 최소한 새 탭으로 열기
      window.open(url, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <div className="rounded-3xl border border-border bg-card p-6">
      <div className="text-xs text-muted-foreground">참여(Trigger)</div>
      <div className="mt-2 grid gap-2">
        <button
          type="button"
          onClick={onToggleLike}
          disabled={loadingLike}
          className="focus-visible:focus-ring h-11 rounded-full bg-foreground text-sm font-semibold text-background hover:opacity-90"
          aria-pressed={like.liked}
        >
          {like.liked ? "좋아요 취소" : "좋아요"}{" "}
          <span className="ml-2 text-xs font-medium opacity-80">
            {like.count.toLocaleString("ko-KR")}
          </span>
        </button>

        <button
          type="button"
          onClick={onShare}
          className="focus-visible:focus-ring h-11 rounded-full border border-border bg-card text-sm font-semibold hover:bg-muted"
        >
          {copied ? "링크 복사됨" : "공유하기"}
        </button>
      </div>

      <p className="mt-3 text-xs text-muted-foreground">
        로그인 없이도 참여할 수 있어요. 로그인하면 익명(anon) 기록이 자동으로 계정에 귀속됩니다.
      </p>
    </div>
  );
}

