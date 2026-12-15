import type { Metadata } from "next";
import Link from "next/link";
import "@fontsource-variable/dm-sans/latin.css";
import "@fontsource-variable/dm-sans/latin-ext.css";
import "@fontsource/cormorant-garamond/latin-500.css";
import "@fontsource/cormorant-garamond/latin-ext-500.css";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "İz Dönüşüm", template: "%s · İz Dönüşüm" },
  description: "İz Dönüşüm Akademi ve randevu platformu.",
};

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="tr">
      <body className="mx-auto flex min-h-screen max-w-7xl flex-col px-5 sm:px-10 lg:px-16">
        <a className="skip" href="#icerik">İçeriğe geç</a>
        <header className="flex items-center justify-between border-b border-line py-6">
          <Link href="/" className="flex items-center gap-2 font-medium tracking-tight" aria-label="İz Dönüşüm ana sayfa">
            <span className="mark" aria-hidden="true">iz</span> İz Dönüşüm
          </Link>
          <nav aria-label="Ana menü" className="flex gap-5 text-sm sm:gap-8">
            <Link href="/akademi">Akademi</Link><Link href="/randevu">Randevu</Link>
          </nav>
        </header>
        <main id="icerik" className="flex-1">{children}</main>
        <footer className="border-t border-line py-5 text-sm text-muted">İz Dönüşüm</footer>
      </body>
    </html>
  );
}
