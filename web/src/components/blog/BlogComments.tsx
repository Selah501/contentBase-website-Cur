"use client";

import { useEffect, useMemo, useState } from "react";
import { useSession } from "next-auth/react";

type Comment = {
  id: string;
  name?: string | null;
  body: string;
  createdAt: number; // epoch ms
};

function timeAgo(ms: number) {
  const diff = Date.now() - ms;
  const sec = Math.floor(diff / 1000);
  if (sec < 60) return "방금 전";
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min}분 전`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}시간 전`;
  const day = Math.floor(hr / 24);
  return `${day}일 전`;
}

export function BlogComments({ slug }: { slug: string }) {
  const { status, data } = useSession();
  const initial = useMemo<Comment[]>(() => [], []);
  const [comments, setComments] = useState<Comment[]>(initial);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);

  useEffect(() => {
    setLoading(true);
    fetch(
      `/api/comments?targetType=content&targetSlug=${encodeURIComponent(slug)}`
    )
      .then(async (res) => {
        if (!res.ok) throw new Error("FETCH_FAILED");
        return (await res.json()) as { comments: Comment[] };
      })
      .then((data) => setComments(data.comments ?? []))
      .catch(() => setComments([]))
      .finally(() => setLoading(false));
  }, [slug]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (posting) return;
    const trimmed = message.trim();
    if (!trimmed) return;

    const displayName =
      status === "authenticated"
        ? data?.user?.name || data?.user?.email?.split("@")[0] || "회원"
        : name.trim()
          ? name.trim().slice(0, 24)
          : undefined;

    setPosting(true);
    fetch("/api/comments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        targetType: "content",
        targetSlug: slug,
        name: displayName,
        body: trimmed.slice(0, 500),
      }),
    })
      .then(async (res) => {
        if (!res.ok) throw new Error("POST_FAILED");
        return (await res.json()) as { comment: Comment };
      })
      .then(({ comment }) => {
        setComments((prev) => [comment, ...prev]);
        setMessage("");
      })
      .catch(() => alert("댓글 등록에 실패했어요. 잠시 후 다시 시도해주세요."))
      .finally(() => setPosting(false));
  };

  return (
    <section className="rounded-3xl border border-border bg-card p-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold">댓글</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            로그인 없이도 남길 수 있어요. 로그인하면 익명(anon) 기록이 자동으로 계정에 귀속됩니다.
          </p>
        </div>
        <div className="text-xs text-muted-foreground">
          {comments.length.toLocaleString("ko-KR")}개
        </div>
      </div>

      <form onSubmit={submit} className="mt-5 grid gap-3">
        <div className="grid gap-2 md:grid-cols-3">
          {status !== "authenticated" ? (
            <label className="md:col-span-1">
              <span className="text-xs text-muted-foreground">닉네임(선택)</span>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 h-11 w-full rounded-2xl border border-border bg-background px-4 text-sm"
                placeholder="예: 민수"
                maxLength={24}
              />
            </label>
          ) : (
            <div className="md:col-span-1">
              <span className="text-xs text-muted-foreground">표시 이름</span>
              <div className="mt-1 flex h-11 items-center rounded-2xl border border-border bg-background px-4 text-sm text-muted-foreground">
                {data?.user?.name || data?.user?.email?.split("@")[0] || "회원"}
              </div>
            </div>
          )}
          <div className="md:col-span-2">
            <span className="text-xs text-muted-foreground">내용</span>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm leading-6"
              placeholder="이 글에서 가장 도움이 된 포인트가 뭐였나요?"
              maxLength={500}
              required
            />
          </div>
        </div>
        <div className="flex items-center justify-between gap-3">
          <div className="text-xs text-muted-foreground">
            {Math.min(500, message.length)}/500
          </div>
          <button
            type="submit"
            disabled={posting}
            className="focus-visible:focus-ring h-11 rounded-full bg-foreground px-5 text-sm font-semibold text-background hover:opacity-90 disabled:opacity-40"
          >
            {posting ? "등록 중…" : "댓글 등록"}
          </button>
        </div>
      </form>

      <div className="mt-6 grid gap-3">
        {loading ? (
          <div className="rounded-2xl border border-border bg-background p-4 text-sm text-muted-foreground">
            불러오는 중…
          </div>
        ) : comments.length === 0 ? (
          <div className="rounded-2xl border border-border bg-background p-4 text-sm text-muted-foreground">
            아직 댓글이 없어요. 첫 댓글로 흐름을 만들어주세요.
          </div>
        ) : (
          comments.map((c) => (
            <article
              key={c.id}
              className="rounded-2xl border border-border bg-background p-4"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="text-sm font-semibold">{c.name ?? "익명"}</div>
                <div className="text-xs text-muted-foreground">
                  {timeAgo(c.createdAt)}
                </div>
              </div>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-foreground">
                {c.body}
              </p>
            </article>
          ))
        )}
      </div>
    </section>
  );
}

