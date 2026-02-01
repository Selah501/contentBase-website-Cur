"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";

type Challenge = {
  id: string;
  title: string;
  subtitle: string;
  days: number;
  spark: string;
};

type Entry = {
  challengeId: string;
  startedAt: number;
  doneDays: number; // 0..days
  nickname: string;
};

export default function ChallengesPage() {
  const { status, data } = useSession();
  const [entry, setEntry] = useState<Entry | null>(null);
  const [nickname, setNickname] = useState("");
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [selectedChallengeId, setSelectedChallengeId] = useState<string>("");
  const [leaderboard, setLeaderboard] = useState<
    { nickname: string; doneDays: number; updatedAt: number }[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [catalogLoading, setCatalogLoading] = useState(true);

  useEffect(() => {
    setCatalogLoading(true);
    fetch("/api/challenges/list")
      .then(async (res) => {
        if (!res.ok) throw new Error("CATALOG_FAILED");
        return (await res.json()) as { challenges: Challenge[] };
      })
      .then((data) => {
        const list = Array.isArray(data.challenges) ? data.challenges : [];
        setChallenges(list);
        if (!selectedChallengeId && list[0]?.id) {
          setSelectedChallengeId(list[0].id);
        }
      })
      .catch(() => {
        setChallenges([]);
      })
      .finally(() => setCatalogLoading(false));
  }, [selectedChallengeId]);

  useEffect(() => {
    // 로그인 상태면 닉네임을 자동 제안(사용자가 수정 가능)
    if (status === "authenticated" && !nickname.trim()) {
      const suggested =
        data?.user?.name || data?.user?.email?.split("@")[0] || "회원";
      setNickname(String(suggested).slice(0, 16));
    }
  }, [status, data, nickname]);

  useEffect(() => {
    // 선택된 챌린지에 기존 참여 기록이 있는지 확인(재방문/새로고침 대응)
    if (!selectedChallengeId) return;
    setLoading(true);
    fetch(
      `/api/challenges/entry?challengeId=${encodeURIComponent(selectedChallengeId)}`
    )
      .then(async (res) => {
        if (!res.ok) throw new Error("ENTRY_FETCH_FAILED");
        return (await res.json()) as { entry: Entry | null };
      })
      .then((data) => setEntry(data.entry))
      .catch(() => setEntry(null))
      .finally(() => setLoading(false));
  }, [selectedChallengeId]);

  const currentChallenge = useMemo(() => {
    return entry ? challenges.find((c) => c.id === entry.challengeId) : null;
  }, [entry, challenges]);

  const start = (challengeId: string) => {
    const nick = nickname.trim() ? nickname.trim().slice(0, 16) : "익명";
    setLoading(true);
    fetch("/api/challenges/entry", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ challengeId, nickname: nick }),
    })
      .then(async (res) => {
        if (!res.ok) throw new Error("START_FAILED");
        return (await res.json()) as { entry: Entry };
      })
      .then((data) => setEntry(data.entry))
      .finally(() => setLoading(false));
  };

  const markDone = () => {
    if (!entry) return;
    const c = challenges.find((x) => x.id === entry.challengeId);
    if (!c) return;
    fetch("/api/challenges/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ challengeId: entry.challengeId, days: c.days }),
    })
      .then(async (res) => {
        if (!res.ok) throw new Error("PROGRESS_FAILED");
        return (await res.json()) as { entry: Entry };
      })
      .then((data) => setEntry(data.entry))
      .catch(() => alert("진행 처리에 실패했어요. 잠시 후 다시 시도해주세요."));
  };

  const reset = () => {
    // 서버 데이터 삭제는 권한과 함께 제공. 지금은 “참여 바꾸기”만 제공.
    setEntry(null);
  };

  const percent = useMemo(() => {
    if (!entry || !currentChallenge) return 0;
    return Math.round((entry.doneDays / currentChallenge.days) * 100);
  }, [entry, currentChallenge]);

  useEffect(() => {
    const challengeId = entry?.challengeId ?? selectedChallengeId;
    if (!challengeId) return;
    fetch(
      `/api/challenges/leaderboard?challengeId=${encodeURIComponent(
        challengeId
      )}`
    )
      .then(async (res) => {
        if (!res.ok) throw new Error("LB_FAILED");
        return (await res.json()) as {
          leaderboard: { nickname: string; doneDays: number; updatedAt: number }[];
        };
      })
      .then((data) => setLeaderboard(data.leaderboard ?? []))
      .catch(() => setLeaderboard([]));
  }, [entry?.challengeId, entry?.doneDays, selectedChallengeId]);

  return (
    <main className="container-app py-10">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">챌린지</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            목표를 공개하면(사회적 동기), 지속이 쉬워져요. 로그인하면 기록이 계정에 저장됩니다.
          </p>
        </div>
        <Link
          href="/community"
          className="focus-visible:focus-ring rounded-full border border-border bg-card px-4 py-2 text-sm font-semibold hover:bg-muted"
        >
          커뮤니티로
        </Link>
      </div>

      {!entry ? (
        <div className="mt-8 grid gap-4 md:grid-cols-12">
          <section className="md:col-span-8">
            <div className="rounded-3xl border border-border bg-card p-6">
              <div className="text-sm font-semibold">참여 준비</div>
              <p className="mt-2 text-sm text-muted-foreground">
                닉네임은 선택이에요. 일단 시작이 최우선(Ability: Time).
              </p>
              <label className="mt-4 block">
                <span className="text-xs text-muted-foreground">닉네임(선택)</span>
                <input
                  className="mt-1 h-11 w-full rounded-2xl border border-border bg-background px-4 text-sm"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder="예: antigravity"
                  maxLength={16}
                />
              </label>
              <div className="mt-3 text-xs text-muted-foreground">
                {status === "authenticated"
                  ? "로그인 상태예요. 이 닉네임으로 리더보드에 기록됩니다."
                  : "로그인 없이도 참여 가능해요. 로그인하면 익명 기록이 자동 귀속됩니다."}
              </div>
            </div>
          </section>
          <aside className="md:col-span-4">
            <div className="rounded-3xl border border-border bg-card p-6">
              <div className="text-xs text-muted-foreground">Spark</div>
              <div className="mt-1 text-sm font-semibold">
                오늘 시작하면 “내일의 나”가 달라집니다.
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                시작 버튼 하나로 참여되게 만들어서, 고민을 줄였습니다.
              </p>
            </div>
          </aside>
        </div>
      ) : null}

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {catalogLoading && challenges.length === 0 ? (
          <div className="rounded-3xl border border-border bg-card p-6 text-sm text-muted-foreground">
            챌린지 목록 불러오는 중…
          </div>
        ) : null}
        {challenges.map((c) => {
          const isActive = entry?.challengeId === c.id;
          return (
            <div key={c.id} className="rounded-3xl border border-border bg-card p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-sm font-semibold">{c.title}</div>
                  <p className="mt-1 text-sm text-muted-foreground">{c.subtitle}</p>
                </div>
                <span className="rounded-full bg-muted px-3 py-1 text-xs font-semibold">
                  {c.days}일
                </span>
              </div>
              <div className="mt-4 rounded-2xl bg-muted p-4">
                <div className="text-xs text-muted-foreground">Spark</div>
                <div className="mt-1 text-sm font-semibold">{c.spark}</div>
              </div>

              {isActive ? (
                <div className="mt-4 grid gap-2">
                  <div className="rounded-2xl border border-border bg-background p-4">
                    <div className="text-xs text-muted-foreground">진행률</div>
                    <div className="mt-2 h-2 w-full rounded-full bg-muted">
                      <div
                        className="h-2 rounded-full bg-foreground"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                    <div className="mt-2 text-xs text-muted-foreground">
                      {entry.doneDays}/{c.days}일 · {percent}%
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={markDone}
                    disabled={loading}
                    className="focus-visible:focus-ring h-11 rounded-full bg-foreground text-sm font-semibold text-background hover:opacity-90"
                  >
                    오늘 완료 처리
                  </button>
                  <button
                    type="button"
                    onClick={reset}
                    className="focus-visible:focus-ring h-11 rounded-full border border-border bg-card text-sm font-semibold hover:bg-muted"
                  >
                    참여 초기화
                  </button>
                </div>
              ) : (
                <div className="mt-4">
                  <div className="mb-2 text-xs text-muted-foreground">
                    {entry && entry.challengeId !== c.id
                      ? "다른 챌린지에 참여 중이에요. 참여를 바꾸려면 ‘참여 초기화’ 후 시작하세요."
                      : ""}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedChallengeId(c.id);
                      start(c.id);
                    }}
                    disabled={loading}
                    className="focus-visible:focus-ring h-11 w-full rounded-full bg-foreground text-sm font-semibold text-background hover:opacity-90"
                  >
                    {loading && selectedChallengeId === c.id ? "시작 중…" : "참여하기"}
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-8 rounded-3xl border border-border bg-card p-6">
        <div className="text-sm font-semibold">리더보드</div>
        <p className="mt-2 text-sm text-muted-foreground">
          DB 기반으로 동작합니다. 같은 챌린지에 참여한 사람들의 진행률을 보여줘요.
        </p>
        {currentChallenge || challenges.find((c) => c.id === selectedChallengeId) ? (
          <div className="mt-4 grid gap-2">
            {leaderboard.length === 0 ? (
              <div className="rounded-2xl border border-border bg-background p-4 text-sm text-muted-foreground">
                아직 기록이 없어요.
              </div>
            ) : (
              leaderboard.map((r, idx) => (
                <div
                  key={`${r.nickname}-${idx}`}
                  className="flex items-center justify-between rounded-2xl border border-border bg-background p-4"
                >
                  <div className="text-sm font-semibold">
                    {idx + 1}. {r.nickname}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {r.doneDays}/
                    {(currentChallenge ?? challenges.find((c) => c.id === selectedChallengeId)!)
                      .days}
                    일
                  </div>
                </div>
              ))
            )}
          </div>
        ) : (
          <div className="mt-4 text-sm text-muted-foreground">
            먼저 챌린지에 참여해보세요.
          </div>
        )}
      </div>
    </main>
  );
}

