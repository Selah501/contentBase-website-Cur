"use client";

import Link from "next/link";
import { signIn } from "next-auth/react";
import { useState } from "react";

export default function LoginClient({ presetEmail }: { presetEmail: string }) {
  const [email, setEmail] = useState(presetEmail);
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const res = await signIn("credentials", {
      redirect: true,
      callbackUrl: "/account",
      email,
      password,
    });
    // redirect:true면 보통 여기로 안 돌아옴. 실패 시만 처리.
    if (res?.error) {
      alert("로그인에 실패했어요. 이메일/비밀번호를 확인해주세요.");
      setLoading(false);
    }
  };

  return (
    <main className="container-app py-10">
      <div className="mx-auto max-w-lg rounded-3xl border border-border bg-card p-8">
        <h1 className="text-2xl font-semibold tracking-tight">로그인</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          데모 DB 기반 로그인입니다. (소셜 로그인 확장은 다음 단계)
        </p>

        <form onSubmit={onSubmit} className="mt-6 grid gap-3">
          <label className="grid gap-1">
            <span className="text-xs text-muted-foreground">이메일</span>
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              required
              className="h-11 rounded-2xl border border-border bg-background px-4 text-sm"
              placeholder="me@example.com"
            />
          </label>
          <label className="grid gap-1">
            <span className="text-xs text-muted-foreground">비밀번호</span>
            <input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              required
              className="h-11 rounded-2xl border border-border bg-background px-4 text-sm"
              placeholder="비밀번호"
            />
          </label>

          <button
            type="submit"
            disabled={loading}
            className="focus-visible:focus-ring mt-2 h-11 rounded-full bg-foreground text-sm font-semibold text-background disabled:opacity-40"
          >
            {loading ? "로그인 중…" : "로그인"}
          </button>

          <p className="mt-2 text-xs text-muted-foreground">
            계정이 없나요?{" "}
            <Link className="underline" href="/signup">
              회원가입
            </Link>
          </p>
        </form>
      </div>
    </main>
  );
}

