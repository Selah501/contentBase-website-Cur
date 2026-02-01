import Link from "next/link";

export const metadata = {
  title: "커뮤니티 | Vibe Coding",
  description: "목표 공유 챌린지·리뷰·Q&A(예정).",
};

export default function CommunityPage() {
  return (
    <main className="container-app py-10">
      <h1 className="text-2xl font-semibold tracking-tight">커뮤니티</h1>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
        다음 단계에서 “목표 공유 챌린지/리더보드/리뷰”를 붙일 거예요. 지금은
        콘텐츠·제품 흐름을 먼저 고정했습니다.
      </p>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <div className="rounded-3xl border border-border bg-card p-6">
          <div className="text-sm font-semibold">목표 공유 챌린지(예정)</div>
          <p className="mt-2 text-sm text-muted-foreground">
            작은 목표를 공개하고, 응원/진행률로 사회적 동기를 강화합니다.
          </p>
          <div className="mt-4">
            <Link
              href="/community/challenges"
              className="focus-visible:focus-ring inline-flex h-11 items-center justify-center rounded-full bg-foreground px-5 text-sm font-semibold text-background hover:opacity-90"
            >
              챌린지 보러가기
            </Link>
          </div>
        </div>
        <div className="rounded-3xl border border-border bg-card p-6">
          <div className="text-sm font-semibold">리뷰 & Q&A(예정)</div>
          <p className="mt-2 text-sm text-muted-foreground">
            콘텐츠/제품 상세에 리뷰·질문을 모아 신뢰와 전환을 높입니다.
          </p>
        </div>
      </div>

      <div className="mt-8">
        <Link
          href="/"
          className="focus-visible:focus-ring inline-flex h-11 items-center justify-center rounded-full border border-border bg-card px-5 text-sm font-semibold hover:bg-muted"
        >
          메인으로 돌아가기
        </Link>
      </div>
    </main>
  );
}

