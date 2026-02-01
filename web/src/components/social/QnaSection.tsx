"use client";

import { useEffect, useMemo, useState } from "react";

type Answer = { id: string; createdAt: number; body: string };
type Question = { id: string; createdAt: number; title: string; body: string; answers: Answer[] };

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

export function QnaSection({
  targetType,
  targetSlug,
  title,
}: {
  targetType: "content" | "product";
  targetSlug: string;
  title: string;
}) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);

  const [qTitle, setQTitle] = useState("");
  const [qBody, setQBody] = useState("");

  const [answerFor, setAnswerFor] = useState<string | null>(null);
  const [aBody, setABody] = useState("");

  const query = useMemo(
    () => `targetType=${encodeURIComponent(targetType)}&targetSlug=${encodeURIComponent(targetSlug)}`,
    [targetType, targetSlug]
  );

  useEffect(() => {
    setLoading(true);
    fetch(`/api/qna?${query}`)
      .then(async (res) => {
        if (!res.ok) throw new Error("FETCH_FAILED");
        return (await res.json()) as { questions: Question[] };
      })
      .then((data) => setQuestions(data.questions ?? []))
      .catch(() => setQuestions([]))
      .finally(() => setLoading(false));
  }, [query]);

  const submitQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    const t = qTitle.trim();
    const b = qBody.trim();
    if (!t || !b) return;

    fetch("/api/qna", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ targetType, targetSlug, title: t, body: b }),
    })
      .then(async (res) => {
        if (!res.ok) throw new Error("POST_FAILED");
        return (await res.json()) as { question: Question };
      })
      .then(({ question }) => {
        setQuestions((prev) => [question, ...prev]);
        setQTitle("");
        setQBody("");
      })
      .catch(() => alert("질문 등록에 실패했어요. 잠시 후 다시 시도해주세요."));
  };

  const submitAnswer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!answerFor) return;
    const b = aBody.trim();
    if (!b) return;

    fetch(`/api/qna/${encodeURIComponent(answerFor)}/answers`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ body: b }),
    })
      .then(async (res) => {
        if (!res.ok) throw new Error("POST_FAILED");
        return (await res.json()) as { answer: Answer };
      })
      .then(({ answer }) => {
        setQuestions((prev) =>
          prev.map((q) =>
            q.id === answerFor ? { ...q, answers: [...q.answers, answer] } : q
          )
        );
        setABody("");
        setAnswerFor(null);
      })
      .catch(() => alert("답변 등록에 실패했어요. 잠시 후 다시 시도해주세요."));
  };

  return (
    <section className="rounded-3xl border border-border bg-card p-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 className="text-sm font-semibold">Q&A</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            질문을 남기면(신호/상기), 구매/학습의 불안을 줄일 수 있어요.
          </p>
        </div>
        <div className="text-xs text-muted-foreground">{questions.length}개</div>
      </div>

      <form onSubmit={submitQuestion} className="mt-5 rounded-2xl border border-border bg-background p-4">
        <div className="grid gap-2">
          <input
            value={qTitle}
            onChange={(e) => setQTitle(e.target.value)}
            className="h-11 rounded-2xl border border-border bg-card px-4 text-sm"
            placeholder={`${title}에 대해 궁금한 점(제목)`}
            maxLength={80}
            required
          />
          <textarea
            value={qBody}
            onChange={(e) => setQBody(e.target.value)}
            className="min-h-[44px] rounded-2xl border border-border bg-card px-4 py-3 text-sm leading-6"
            placeholder="자세히 적어주면 더 좋은 답변이 달려요. (최대 1200자)"
            maxLength={1200}
            required
          />
        </div>
        <div className="mt-3 flex items-center justify-between">
          <div className="text-xs text-muted-foreground">
            {Math.min(1200, qBody.length)}/1200
          </div>
          <button
            type="submit"
            className="focus-visible:focus-ring h-10 rounded-full bg-foreground px-4 text-sm font-semibold text-background hover:opacity-90"
          >
            질문 등록
          </button>
        </div>
      </form>

      <div className="mt-5 space-y-3">
        {loading ? (
          <div className="rounded-2xl border border-border bg-background p-4 text-sm text-muted-foreground">
            불러오는 중…
          </div>
        ) : questions.length === 0 ? (
          <div className="rounded-2xl border border-border bg-background p-4 text-sm text-muted-foreground">
            아직 질문이 없어요. 첫 질문이 ‘신뢰’를 만듭니다.
          </div>
        ) : (
          questions.map((q) => (
            <article key={q.id} className="rounded-2xl border border-border bg-background p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-sm font-semibold">{q.title}</div>
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-muted-foreground">
                    {q.body}
                  </p>
                </div>
                <div className="text-xs text-muted-foreground">{formatAgo(q.createdAt)}</div>
              </div>

              <div className="mt-4 border-t border-border/70 pt-4">
                <div className="flex items-center justify-between">
                  <div className="text-xs text-muted-foreground">
                    답변 {q.answers.length}개
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setAnswerFor(q.id);
                      setABody("");
                    }}
                    className="focus-visible:focus-ring rounded-full border border-border bg-card px-3 py-2 text-xs font-semibold hover:bg-muted"
                  >
                    답변 달기
                  </button>
                </div>

                {q.answers.length ? (
                  <div className="mt-3 space-y-2">
                    {q.answers.map((a) => (
                      <div key={a.id} className="rounded-2xl bg-muted p-3">
                        <div className="text-xs text-muted-foreground">{formatAgo(a.createdAt)}</div>
                        <p className="mt-1 whitespace-pre-wrap text-sm leading-6">{a.body}</p>
                      </div>
                    ))}
                  </div>
                ) : null}

                {answerFor === q.id ? (
                  <form onSubmit={submitAnswer} className="mt-3 grid gap-2">
                    <textarea
                      value={aBody}
                      onChange={(e) => setABody(e.target.value)}
                      className="min-h-[44px] rounded-2xl border border-border bg-card px-4 py-3 text-sm leading-6"
                      placeholder="답변을 입력하세요 (최대 1200자)"
                      maxLength={1200}
                      required
                    />
                    <div className="flex items-center justify-between">
                      <div className="text-xs text-muted-foreground">
                        {Math.min(1200, aBody.length)}/1200
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => setAnswerFor(null)}
                          className="focus-visible:focus-ring h-10 rounded-full border border-border bg-card px-4 text-xs font-semibold hover:bg-muted"
                        >
                          취소
                        </button>
                        <button
                          type="submit"
                          className="focus-visible:focus-ring h-10 rounded-full bg-foreground px-4 text-xs font-semibold text-background hover:opacity-90"
                        >
                          답변 등록
                        </button>
                      </div>
                    </div>
                  </form>
                ) : null}
              </div>
            </article>
          ))
        )}
      </div>
    </section>
  );
}

