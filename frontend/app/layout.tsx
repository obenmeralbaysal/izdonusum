import type { Metadata } from "next";
import Link from "next/link";
import "@fontsource-variable/dm-sans";
import "@fontsource/cormorant-garamond/latin-500.css";
import "@fontsource/cormorant-garamond/latin-ext-500.css";
import "./globals.css";
import { getBrand, onColor } from "./brand";
import type { CSSProperties } from "react";

export async function generateMetadata(): Promise<Metadata> {
  const brand = await getBrand();
  return {
    title: { default: brand.name, template: "%s · " + brand.name },
    description: brand.name + " Akademi ve randevu platformu.",
    icons: brand.favicon ? { icon: brand.favicon } : undefined,
  };
}

export default async function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  const brand = await getBrand();
  const style = { "--brand": brand.primary, "--brand-on": onColor(brand.primary), "--accent": brand.accent } as CSSProperties;
  return (
    <html lang="tr">
      <body style={style} className="mx-auto flex min-h-screen max-w-7xl flex-col px-5 sm:px-10 lg:px-16">
        <a className="skip" href="#icerik">İçeriğe geç</a>
        <header className="flex items-center justify-between border-b border-line py-6">
          <Link href="/" className="identity flex items-center gap-3 font-display text-3xl" aria-label={brand.name + " ana sayfa"}>
            {brand.logo ? <img src={brand.logo} alt="" className="header-logo max-h-16 max-w-40 object-contain" /> : <span className="mark" aria-hidden="true">iz</span>} {brand.name}
          </Link>
        </header>
        <main id="icerik" className="flex-1">{children}</main>
        <footer className="border-t border-line py-5 text-sm text-muted">izbutuncul.com</footer>
      </body>
    </html>
  );
}
