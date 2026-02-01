export function getSiteUrl() {
  // 공개 URL(OG/Redirect 등) 기준
  // 로컬 개발에서는 ENV_EXAMPLE.md 기준으로 NEXT_PUBLIC_SITE_URL을 사용
  const url =
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.SITE_URL ||
    "http://127.0.0.1:3210";
  return url.replace(/\/+$/, "");
}

