import Link from "next/link";
import { requireAdmin } from "@/lib/server/admin";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await requireAdmin();

  return (
    <main className="container-app py-10">
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">관리자</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {admin.email ?? admin.name ?? admin.id} · admin
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/admin"
              className="focus-visible:focus-ring rounded-full border border-border bg-card px-4 py-2 text-sm font-semibold hover:bg-muted"
            >
              대시보드
            </Link>
            <Link
              href="/admin/content"
              className="focus-visible:focus-ring rounded-full border border-border bg-card px-4 py-2 text-sm font-semibold hover:bg-muted"
            >
              콘텐츠
            </Link>
            <Link
              href="/admin/products"
              className="focus-visible:focus-ring rounded-full border border-border bg-card px-4 py-2 text-sm font-semibold hover:bg-muted"
            >
              제품
            </Link>
            <Link
              href="/admin/challenges"
              className="focus-visible:focus-ring rounded-full border border-border bg-card px-4 py-2 text-sm font-semibold hover:bg-muted"
            >
              챌린지
            </Link>
            <Link
              href="/admin/orders"
              className="focus-visible:focus-ring rounded-full border border-border bg-card px-4 py-2 text-sm font-semibold hover:bg-muted"
            >
              주문
            </Link>
            <Link
              href="/"
              className="focus-visible:focus-ring rounded-full border border-border bg-card px-4 py-2 text-sm font-semibold hover:bg-muted"
            >
              사이트로
            </Link>
          </div>
        </div>

        {children}
      </div>
    </main>
  );
}

