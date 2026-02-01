import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { Providers } from "@/components/Providers";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Vibe Coding",
  description:
    "가치 있는 콘텐츠(강의·전자책·블로그)와 성장/생산성 제품(굿즈·디지털 플래너)을 한 곳에서.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://127.0.0.1:3210"),
  openGraph: {
    title: "Vibe Coding",
    description:
      "콘텐츠로 배우고, 제품으로 바로 실행하는 성장·생산성 플랫폼.",
    type: "website",
    images: [{ url: "/globe.svg" }],
  },
  twitter: {
    card: "summary",
    title: "Vibe Coding",
    description: "콘텐츠로 배우고, 제품으로 바로 실행하는 성장·생산성 플랫폼.",
    images: ["/globe.svg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <Providers>
          <div className="min-h-dvh bg-background text-foreground">
            <SiteHeader />
            {children}
            <SiteFooter />
          </div>
        </Providers>
      </body>
    </html>
  );
}
