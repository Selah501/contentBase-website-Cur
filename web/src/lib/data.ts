import type { ContentItem, Product } from "@/lib/types";

export const featuredContent: ContentItem[] = [
  {
    slug: "fbm-for-busy-people",
    kind: "VOD",
    title: "바쁜 사람을 위한 행동 설계(FBM) 60분",
    summary:
      "동기·능력·트리거를 ‘UI 문장’으로 바꾸는 실전 프레임워크. 바로 적용 가능한 템플릿 제공.",
    level: "입문",
    minutes: 62,
    toc: [
      "FBM 한 장 요약 (Motivation·Ability·Trigger)",
      "사용자 행동을 ‘문장’으로 쪼개기",
      "Ability를 낮추는 6가지 레버",
      "Trigger 설계: Spark/Facilitator/Signal",
      "실습: 랜딩 CTA 3개 만들기",
    ],
    relatedProductSlugs: ["digital-planner-pro", "habit-tracker-pack"],
    tags: ["FBM", "습관", "UX"],
    instructor: "GA 팀",
    ratingAvg: 4.8,
    ratingCount: 312,
  },
  {
    slug: "planner-system-starter",
    kind: "PDF",
    title: "디지털 플래너 시스템: 7일 스타터",
    summary:
      "하루 10분으로 일정/목표/리뷰를 자동화하는 구조. ‘실패 방지’ 체크리스트 포함.",
    level: "입문",
    pages: 38,
    toc: [
      "Day 1: 목표를 ‘행동’으로 번역하기",
      "Day 2: 시작을 쉽게 만드는 환경",
      "Day 3: 10분 루틴 설계",
      "Day 4: 실패 방지 체크리스트",
      "Day 5: 보상(포인트/배지) 시각화",
      "Day 6: 주간 리뷰",
      "Day 7: 다음 4주 계획",
    ],
    relatedProductSlugs: ["digital-planner-pro", "habit-tracker-pack"],
    tags: ["플래너", "루틴", "생산성"],
    ratingAvg: 4.7,
    ratingCount: 198,
  },
  {
    slug: "deep-work-with-rituals",
    kind: "BLOG",
    title: "딥워크를 만드는 3가지 의식(ritual)",
    summary:
      "의지 대신 ‘환경’과 ‘시작 신호’를 설계하는 방법. 오늘 바로 쓸 수 있는 문장 예시.",
    level: "중급",
    toc: ["의식 1: 시작 신호", "의식 2: 마찰 제거", "의식 3: 작은 보상"],
    publishedAt: "2026-02-01",
    relatedProductSlugs: ["focus-kit", "habit-tracker-pack", "digital-planner-pro"],
    bodyMarkdown: `# 딥워크를 만드는 3가지 의식(ritual)

집중은 의지로 만드는 게 아니라 **환경 + 시작 신호 + 작은 보상**으로 ‘설계’할 수 있어요.

## 의식 1: 시작 신호(Trigger)를 고정하기
뇌가 고민하기 전에 “지금 시작”을 알려주는 신호를 하나만 정합니다.

- 예: 타이머 10분을 켜면, 무조건 ‘첫 문장’만 씁니다.
- 예: 책상 위에 노트 1장만 펼쳐두고, 펜을 손에 쥡니다.

## 의식 2: 마찰(Ability)을 낮추기
시작까지 걸리는 **클릭/생각/이동**을 줄이면, ‘시작’이 거의 자동이 됩니다.

- 로그인 없이 읽기(초기)
- 체크리스트 1개만 보이게
- 다음 행동 버튼 1개만 크게

## 의식 3: 작은 보상(Pleasure)을 시각화하기
완료 후 즉시 보상이 보이면, 다음날 다시 돌아오기 쉬워요.

- 배지 1개
- 포인트 50
- “오늘도 했다” 한 줄 기록

---
오늘은 딱 10분만 해봐요. **첫 행동**이 가장 중요합니다.`,
    tags: ["집중", "루틴", "환경설계"],
    ratingAvg: 4.6,
    ratingCount: 84,
  },
];

export const featuredProducts: Product[] = [
  {
    slug: "digital-planner-pro",
    kind: "디지털",
    title: "디지털 플래너 Pro (2026)",
    summary: "일정·목표·리뷰가 한 장으로 연결되는 올인원. 템플릿 40+ 포함.",
    priceKRW: 29000,
    badge: "인기",
    tags: ["플래너", "템플릿", "Notion/Goodnotes"],
    ratingAvg: 4.8,
    ratingCount: 521,
  },
  {
    slug: "focus-kit",
    kind: "실물",
    title: "포커스 킷 (노트 + 펜 + 스티커)",
    summary: "시작을 쉽게 만드는 ‘촉진제’ 세트. 1주 사용 가이드 포함.",
    priceKRW: 24000,
    badge: "신규",
    tags: ["굿즈", "집중", "시작"],
    ratingAvg: 4.5,
    ratingCount: 77,
  },
  {
    slug: "habit-tracker-pack",
    kind: "디지털",
    title: "습관 트래커 팩",
    summary: "배지/포인트 감각을 살린 트래커 12종. 작은 보상을 시각화.",
    priceKRW: 12000,
    badge: "할인",
    tags: ["트래커", "배지", "시각화"],
    ratingAvg: 4.6,
    ratingCount: 133,
  },
];

export function findContentBySlug(slug: string) {
  return featuredContent.find((c) => c.slug === slug);
}

export function findProductBySlug(slug: string) {
  return featuredProducts.find((p) => p.slug === slug);
}

export function findContentsRelatedToProduct(productSlug: string) {
  return featuredContent.filter((c) =>
    (c.relatedProductSlugs ?? []).includes(productSlug)
  );
}

