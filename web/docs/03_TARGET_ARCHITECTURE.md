# 03. 목표 아키텍처(실서비스 버전)

## 결론(권장)
초기에는 **Next.js 단일 서비스(모놀리스) + Postgres + Redis**로 시작하고,
트래픽/도메인 분리가 필요해지면 Microservices로 분리한다.

이유:
- MVP 속도(Ability: Time)
- 운영 단순성
- 이후 분리도 쉬움(도메인 경계 문서화로 대비)

## 도메인 모듈(향후 분리 단위)

- **Auth**: 회원/소셜로그인/세션
- **Content**: 콘텐츠 메타/본문/자산(영상/PDF)/DRM
- **Commerce**: 상품/재고/장바구니/주문/결제
- **Community**: 리뷰/Q&A/댓글/챌린지/리더보드
- **Marketing**: 쿠폰/프로모션/사전알림/캠페인
- **Analytics**: GA4 이벤트/서버 이벤트/대시보드

## DB(권장 스키마 방향)

- Postgres
  - users, sessions
  - (Auth.js/NextAuth) accounts, verification_tokens
  - contents, content_assets
  - products, inventories
  - carts, cart_items
  - orders, order_items, shipments
  - reviews, questions, answers, comments
  - challenges, challenge_entries
  - points_ledger, badges

- Redis(선택)
  - 세션 캐시
  - 레이트리밋
  - 작업 큐(알림)

## 환경변수(로컬/운영 공통)

- `DATABASE_URL`
- `AUTH_SECRET` (NextAuth 세션 암호화 키)

## 결제/배송

- 1차(한국): PG 1개부터(토스/이니시스/나이스 중 택1) → 주문/결제 상태 표준화
- 실물 배송: shipment 상태(배송준비/배송중/배송완료) + 알림(이메일/SMS)

## DRM/보호(초기 현실적 접근)

- PDF: “권한 기반 다운로드/뷰어”부터 → 이후 watermark/캡처 방지 등 단계적 강화
- VOD: 스트리밍(서명 URL) + 토큰 기반 접근 → 이후 상용 DRM 검토

