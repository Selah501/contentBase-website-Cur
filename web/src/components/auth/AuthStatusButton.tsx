"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";

export function AuthStatusButton() {
  const { status } = useSession();

  if (status === "loading") {
    return (
      <div className="h-10 w-[88px] rounded-full border border-border bg-card" />
    );
  }

  if (status === "authenticated") {
    return (
      <Link
        href="/account"
        className="focus-visible:focus-ring rounded-full bg-foreground px-3 py-2 text-sm font-semibold text-background hover:opacity-90"
      >
        마이페이지
      </Link>
    );
  }

  return (
    <Link
      href="/login"
      className="focus-visible:focus-ring rounded-full bg-foreground px-3 py-2 text-sm font-semibold text-background hover:opacity-90"
    >
      로그인
    </Link>
  );
}

