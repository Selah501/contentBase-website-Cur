import Link from "next/link";
import { signupAction } from "@/app/signup/actions";

export default function SignupPage() {
  return (
    <main className="container-app py-10">
      <div className="mx-auto max-w-lg rounded-3xl border border-border bg-card p-8">
        <h1 className="text-2xl font-semibold tracking-tight">회원가입</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          최소 입력으로 시작합니다. (소셜 로그인 확장은 다음 단계)
        </p>

        <form action={signupAction} className="mt-6 grid gap-3">
          <label className="grid gap-1">
            <span className="text-xs text-muted-foreground">이름(선택)</span>
            <input
              name="name"
              className="h-11 rounded-2xl border border-border bg-background px-4 text-sm"
              placeholder="예: antigravity"
              maxLength={40}
            />
          </label>
          <label className="grid gap-1">
            <span className="text-xs text-muted-foreground">이메일</span>
            <input
              name="email"
              type="email"
              required
              className="h-11 rounded-2xl border border-border bg-background px-4 text-sm"
              placeholder="me@example.com"
            />
          </label>
          <label className="grid gap-1">
            <span className="text-xs text-muted-foreground">비밀번호</span>
            <input
              name="password"
              type="password"
              required
              minLength={6}
              className="h-11 rounded-2xl border border-border bg-background px-4 text-sm"
              placeholder="6자 이상"
            />
          </label>

          <button
            type="submit"
            className="focus-visible:focus-ring mt-2 h-11 rounded-full bg-foreground text-sm font-semibold text-background hover:opacity-90"
          >
            가입하고 시작하기
          </button>

          <p className="mt-2 text-xs text-muted-foreground">
            이미 계정이 있나요?{" "}
            <Link className="underline" href="/login">
              로그인
            </Link>
          </p>
        </form>
      </div>
    </main>
  );
}

