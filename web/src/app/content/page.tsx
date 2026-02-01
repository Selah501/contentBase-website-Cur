import { listContent } from "@/lib/server/catalog";
import { ContentIndexGrid } from "@/components/content/ContentIndexGrid";

export const metadata = {
  title: "콘텐츠 | Vibe Coding",
  description: "강의·전자책·블로그 콘텐츠를 둘러보고 바로 시작하세요.",
};

export default async function ContentIndexPage() {
  const items = await listContent();
  return (
    <main className="container-app py-10">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold tracking-tight">콘텐츠</h1>
        <p className="text-sm text-muted-foreground">
          이제 DB 기반으로 조회됩니다. (다음: CMS/검색/태그/필터 강화)
        </p>
      </div>

      <ContentIndexGrid items={items} />
    </main>
  );
}

