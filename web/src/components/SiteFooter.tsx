import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t border-border/70 bg-background">
      <div className="container-app py-10">
        <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
          <div className="space-y-2">
            <div className="text-sm font-semibold">Vibe Coding</div>
            <p className="max-w-md text-sm text-muted-foreground">
              가치 있는 콘텐츠와 제품을 한 곳에서. 작은 습관이 큰 변화를 만드는 흐름을
              설계합니다.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-6 text-sm md:grid-cols-3">
            <div className="space-y-2">
              <div className="font-semibold">둘러보기</div>
              <ul className="space-y-1 text-muted-foreground">
                <li>
                  <Link className="hover:text-foreground" href="/content">
                    콘텐츠
                  </Link>
                </li>
                <li>
                  <Link className="hover:text-foreground" href="/products">
                    제품
                  </Link>
                </li>
                <li>
                  <Link className="hover:text-foreground" href="/community">
                    커뮤니티
                  </Link>
                </li>
              </ul>
            </div>
            <div className="space-y-2">
              <div className="font-semibold">정책</div>
              <ul className="space-y-1 text-muted-foreground">
                <li>
                  <Link className="hover:text-foreground" href="/policy/privacy">
                    개인정보처리방침
                  </Link>
                </li>
                <li>
                  <Link className="hover:text-foreground" href="/policy/terms">
                    이용약관
                  </Link>
                </li>
              </ul>
            </div>
            <div className="space-y-2">
              <div className="font-semibold">지원</div>
              <ul className="space-y-1 text-muted-foreground">
                <li>
                  <Link className="hover:text-foreground" href="/help">
                    도움말
                  </Link>
                </li>
                <li>
                  <Link className="hover:text-foreground" href="/contact">
                    문의
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-border/70 pt-6 text-xs text-muted-foreground md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} Vibe Coding. All rights reserved.</p>
          <p className="text-muted-foreground/80">
            FBM 기반 UX: 동기(Motivation)·능력(Ability)·트리거(Trigger)
          </p>
        </div>
      </div>
    </footer>
  );
}

