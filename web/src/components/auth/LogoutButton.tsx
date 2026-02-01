"use client";

import { signOut } from "next-auth/react";

export function LogoutButton() {
  return (
    <button
      type="button"
      onClick={() => signOut({ callbackUrl: "/" })}
      className="focus-visible:focus-ring rounded-full border border-border bg-card px-3 py-2 text-sm font-semibold hover:bg-muted"
    >
      로그아웃
    </button>
  );
}

