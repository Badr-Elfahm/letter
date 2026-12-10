import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { getViewer } from "@/lib/auth";

export const metadata: Metadata = {
  title: "ليتر — أفلام ومسلسلات وألعاب وكتب",
  description: "سجّل ما تشاهده وتقيّمه، وتابع من تثق بذوقهم.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const viewer = await getViewer();

  return (
    <html lang="ar" dir="rtl">
      <body>
        <header className="site-header">
          <div className="bar">
            <Link href="/" className="brand">
              لي<span>تر</span>
            </Link>
            <nav className="site-nav">
              <Link href="/">الرئيسية</Link>
              <Link href="/search">البحث</Link>
              <Link href="/library">مكتبتي</Link>
            </nav>
            <div className="header-end">
              {viewer ? (
                <>
                  <Link href={`/u/${viewer.username}`}>{viewer.displayName}</Link>
                  <Link href="/settings" className="small">
                    الإعدادات
                  </Link>
                  <form action="/api/auth/logout" method="post">
                    <button className="btn small ghost" type="submit">
                      خروج
                    </button>
                  </form>
                </>
              ) : (
                <>
                  <Link href="/login" className="btn small ghost">
                    دخول
                  </Link>
                  <Link href="/signup" className="btn small primary">
                    حساب جديد
                  </Link>
                </>
              )}
            </div>
          </div>
        </header>
        <main className="shell">{children}</main>
      </body>
    </html>
  );
}
