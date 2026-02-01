# 02. RUNBOOK (개발/운영 가이드)

## 실행

```bash
cd web
npm install
npm run dev:3210
```

접속: `http://127.0.0.1:3210`

### 환경변수(Windows PowerShell)

```powershell
cd web
$env:DATABASE_URL = "file:./dev.db" # Docker/Postgres가 없으면 이 값으로 계속 개발 가능
$env:AUTH_SECRET = "dev-only-secret-change-me"
$env:NEXT_PUBLIC_SITE_URL = "http://127.0.0.1:3210"
$env:NEXTAUTH_URL = "http://127.0.0.1:3210"

# (선택) Stripe 테스트 결제
$env:STRIPE_SECRET_KEY = "sk_test_..."
$env:STRIPE_WEBHOOK_SECRET = "whsec_..."

# DB 반영
npm run db:push
npm run db:seed
npm run dev:3210
```

### (선택) Postgres/Redis로 전환

> Docker가 설치되어 있을 때만 사용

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

## Stripe 테스트 결제(로컬)

- 체크아웃 화면: `/checkout`
- 결제 세션 생성 API: `/api/payments/create-checkout-session`
- 웹훅 수신 API: `/api/payments/webhook`

### (권장) Stripe CLI로 웹훅 포워딩

1) Stripe CLI 로그인:

```bash
stripe login
```

2) 로컬로 웹훅 포워딩(리슨):

```bash
stripe listen --forward-to http://127.0.0.1:3210/api/payments/webhook
```

3) 위 listen 출력에 표시되는 `whsec_...` 값을 `STRIPE_WEBHOOK_SECRET`로 설정

4) 결제 시나리오 테스트:

- `/checkout`에서 결제 버튼 → Stripe Hosted Checkout으로 이동
- 결제 완료 후 `/orders/[id]?paid=1`로 리다이렉트
- 웹훅이 들어오면 DB의 `Order.paymentStatus`가 `PAID`로 바뀜

## 빌드

```bash
cd web
npm run build
npm run start
```

## 트러블슈팅

### 1) 포트 충돌(EADDRINUSE)

- 다른 프로세스가 포트를 쓰고 있으면 `dev:3210`도 실패할 수 있음
- 해결: 사용중 포트를 정리하거나 다른 포트로 실행

```bash
npm run dev -- --port 3300 --hostname 127.0.0.1
```

### 2) Next dev lock(.next/dev/lock)

같은 프로젝트에서 dev 서버를 중복 실행하면 lock 오류가 발생할 수 있음.

- 해결: 기존 dev 프로세스 종료 후 재실행

### 3) 로그인/회원가입(데모)

- 회원가입: `/signup`
- 로그인: `/login`
- 로그인 후: `/account`
- **자동 귀속(Claim)**: 로그인하면 기존 익명(anon) 데이터(주문/리뷰/댓글/좋아요/챌린지)가 `userId`로 자동 귀속됩니다. (`/api/claim`)

## 배포(초안)

- 1차: Vercel 배포(가장 빠름)
- 2차: GCP + Cloud Run(확장/마이크로서비스 연동)

DB/결제/인증이 붙기 전까지는 정적/SSR 혼합이라 Vercel이 가장 편함.

