import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(req: NextRequest) {
  const res = NextResponse.next();
  const existing = req.cookies.get("ga_anon_id")?.value;
  if (!existing) {
    res.cookies.set("ga_anon_id", crypto.randomUUID(), {
      httpOnly: true,
      sameSite: "lax",
      secure: false,
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
    });
  }
  return res;
}

export const config = {
  matcher: ["/((?!_next|.*\\..*).*)"],
};

