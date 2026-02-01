# ENV 예시(복붙용)

> 보안 규칙: 키/비밀번호는 코드에 하드코딩 금지. 로컬에서는 PowerShell 환경변수로 설정하세요.

## 로컬(Postgres + Redis: docker-compose)

```powershell
cd web

# Postgres (docker-compose 기본값)
$env:DATABASE_URL = "postgresql://vibe:vibe@127.0.0.1:5432/vibe?schema=public"

# NextAuth
$env:AUTH_SECRET = "dev-only-secret-change-me"
$env:NEXTAUTH_URL = "http://127.0.0.1:3210"

# 사이트 URL(메타/OG 기준)
$env:NEXT_PUBLIC_SITE_URL = "http://127.0.0.1:3210"
```

## 결제(Stripe 테스트키)

```powershell
$env:STRIPE_SECRET_KEY = "sk_test_..."
$env:STRIPE_WEBHOOK_SECRET = "whsec_..."
```

