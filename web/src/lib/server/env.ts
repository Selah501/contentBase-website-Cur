// 서버에서만 사용: 개발 편의용 기본값을 설정합니다.
// (CI/프로덕션에서는 반드시 환경변수를 주입하세요.)

export function ensureServerEnv() {
  // Prisma: env가 없으면 로컬 sqlite로 동작
  if (!process.env.DATABASE_URL) {
    process.env.DATABASE_URL = "file:./dev.db";
  }

  // 추후 Auth/결제 연동 시 사용(지금은 데모)
  if (!process.env.AUTH_SECRET) {
    process.env.AUTH_SECRET = "dev-only-secret-change-me";
  }

  // NextAuth는 NEXTAUTH_URL을 참고합니다(없으면 경고).
  if (!process.env.NEXTAUTH_URL) {
    process.env.NEXTAUTH_URL =
      process.env.NEXT_PUBLIC_SITE_URL || "http://127.0.0.1:3210";
  }
}

