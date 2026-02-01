# 00. NEXT AGENT 핸드오프(필독)

이 문서는 “다른 에이전트가 바로 이어서 개발”할 수 있게 현재 상태/결정/다음 작업을 한 장으로 정리합니다.

## 1) 현재 앱 요약(무엇이 이미 되는가)

- **기술 스택**: Next.js(App Router) + React + TypeScript + Tailwind
- **핵심 흐름(혼합: DB + 로컬 저장)**:
  - 콘텐츠 → 제품 전환(관련 제품/관련 콘텐츠 양방향)
  - 블로그: 좋아요/댓글(DB) + 공유(클라)
  - 학습 진도/완료 보상(로컬 저장)
  - 장바구니(로컬) → 체크아웃 → 주문 생성(DB) → Stripe 결제(테스트) → 웹훅으로 결제상태 갱신(DB)
  - 마이페이지(주문내역: DB / 포인트·배지: 데모)
  - 커뮤니티: 리뷰/Q&A/챌린지(참여/진행/리더보드) DB 기반
  - **카탈로그(Content/Product/Challenge)**: DB 기반(시드로 주입)

## 2) 실행 방법(가장 안정적인 방법)

**중요**: 이 레포는 `web/`이 실제 앱 루트입니다.

```bash
cd web
npm install
npm run dev:3210
```

접속: `http://127.0.0.1:3210`

## 3) 핵심 로컬 저장 키(데모 데이터 위치)

- **콘텐츠 진도**: `ga_content_progress:{contentSlug}`
- **장바구니**: `ga_cart_v1`

> 참고: 주문/좋아요/댓글/리뷰/Q&A/챌린지는 현재 DB로 전환됨.

## 4) 현재 페이지/라우트

- 메인: `/`
- 콘텐츠: `/content`, `/content/[slug]`
- 제품: `/products`, `/products/[slug]`
- 장바구니: `/cart`
- 체크아웃: `/checkout`
- 주문완료: `/orders/[id]`
- 마이페이지: `/account`
- 커뮤니티: `/community`, `/community/challenges`

### 결제 API(Stripe 테스트)

- `/api/payments/create-checkout-session` (POST)
- `/api/payments/webhook` (POST, Stripe signature 필요)

## 5) “끝까지 개발”을 위한 다음 큰 단계(우선순위)

### Phase 2: 데모 → 실서비스 전환(최우선)

1. **DB 도입(Postgres)** + ORM(Prisma 권장)
2. **인증/회원(Auth.js/NextAuth)**: 이메일+소셜(구글/카카오/네이버)
3. **장바구니/주문/포인트/배지** 서버 저장 전환
4. **실물 배송**: 주소 자동완성(선택), 주문 상태, 알림(이메일/SMS)
5. **디지털 다운로드/DRM 방향**: “권한 기반 다운로드”부터(초기), 이후 스트리밍/DRM 확장
6. **리뷰/Q&A 통합**(콘텐츠/제품 공통)
7. **관리자(Admin)**: 콘텐츠/제품/주문/커뮤니티 관리
8. **결제 연동**: 국내 PG 1개부터(토스/이니시스 등) → 단계적 확장
9. **분석/로그**: GA4 이벤트 + 서버 로그/대시보드

## 7) 최근 변경(리미트 대비용 빠른 요약)

- DB 전환 진행중:
  - 콘텐츠/제품/챌린지: DB 모델 추가 + 시드(`npm run db:seed`) + 페이지 조회 DB 기반 전환
  - 주문/orders: DB 저장 + API `/api/orders`, `/api/orders/[id]`
  - 리뷰/Q&A: DB 저장 + API `/api/reviews`, `/api/qna`
  - 좋아요/댓글: DB 저장 + API `/api/likes`, `/api/comments`
  - 챌린지: DB 저장 + API `/api/challenges/*`
- P0 보안 기본기:
  - 주요 API에 zod 입력검증 + 간단 레이트리밋 적용
- 결제(Stripe 테스트) 추가:
  - 체크아웃에서 Stripe Hosted Checkout으로 리다이렉트
  - 웹훅(`/api/payments/webhook`)으로 `Order.paymentStatus` 자동 갱신
- 인증 추가:
  - `/api/auth/[...nextauth]`
  - `/login`, `/signup`
  - 로그인 시 anon 데이터 자동 귀속(Claim): `src/lib/server/claim.ts`

## 6) 규칙(중요)

- 문구/UX는 **FBM(동기/능력/트리거)**를 기준으로 유지.
- 초기에는 “능력(Ability)”을 위해 **클릭/입력 최소화**를 최우선.
- 민감정보/API키는 **절대 하드코딩 금지**. `.env` 사용.

