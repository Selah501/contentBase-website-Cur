# Windows 환경변수 설정(로컬 DB)

이 프로젝트는 `web/prisma/schema.prisma`에서 `DATABASE_URL`을 사용합니다.

현재 환경에서는 `.env` 파일 생성이 제한될 수 있어, 아래처럼 **PowerShell에서 환경변수**로 설정합니다.

## 1) 현재 터미널 세션에서만 설정

```powershell
cd web
$env:DATABASE_URL = "file:./dev.db"
$env:AUTH_SECRET = "dev-only-secret-change-me"
$env:NEXT_PUBLIC_SITE_URL = "http://127.0.0.1:3210"
$env:NEXTAUTH_URL = "http://127.0.0.1:3210"

# (선택) Stripe 테스트 결제
$env:STRIPE_SECRET_KEY = "sk_test_..."
$env:STRIPE_WEBHOOK_SECRET = "whsec_..."
npm run db:push
npm run db:seed
npm run dev:3210
```

## (선택) Postgres로 실행( Docker 설치 시 )

```powershell
cd web
docker compose up -d
$env:DATABASE_URL = "postgresql://vibe:vibe@127.0.0.1:5432/vibe?schema=public"
$env:AUTH_SECRET = "dev-only-secret-change-me"
$env:NEXT_PUBLIC_SITE_URL = "http://127.0.0.1:3210"
$env:NEXTAUTH_URL = "http://127.0.0.1:3210"

# (선택) Stripe 테스트 결제
$env:STRIPE_SECRET_KEY = "sk_test_..."
$env:STRIPE_WEBHOOK_SECRET = "whsec_..."
npm run db:push:postgres
npm run db:seed
npm run dev:3210
```

## 2) 영구 설정(사용자 환경변수)

```powershell
[Environment]::SetEnvironmentVariable("DATABASE_URL", "file:./dev.db", "User")
```

Cursor/터미널을 재시작한 뒤:

```powershell
cd web
npm run db:push
npm run dev:3210
```

