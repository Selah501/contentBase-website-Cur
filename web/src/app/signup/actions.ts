"use server";

import { redirect } from "next/navigation";
import { createUser } from "@/lib/server/auth";

export async function signupAction(formData: FormData) {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const name = String(formData.get("name") ?? "");

  await createUser({ email, password, name });
  // next-auth v4에서는 서버 액션에서 signIn을 직접 호출하기 어렵기 때문에 로그인 화면으로 보냄
  redirect(`/login?email=${encodeURIComponent(email.trim().toLowerCase())}`);
}

