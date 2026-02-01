import LoginClient from "@/components/auth/LoginClient";

export default function LoginPage({
  searchParams,
}: {
  searchParams?: { email?: string };
}) {
  return <LoginClient presetEmail={searchParams?.email ?? ""} />;
}

