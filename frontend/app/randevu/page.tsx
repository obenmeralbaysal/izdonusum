import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

export const metadata: Metadata = { title: "Randevu" };
export const dynamic = "force-dynamic";

export default function Booking() {
  const configured = process.env.BOOKING_URL;
  if (configured && URL.canParse(configured)) {
    const url = new URL(configured);
    if (url.protocol === "https:" && !url.username && !url.password) redirect(url.href);
  }

  return (
    <section className="max-w-3xl py-14 sm:py-20">
      <Link className="back text-sm text-muted" href="/">← Ana sayfa</Link>
      <h1 className="mt-6 font-display text-6xl">Randevu</h1>
      <p className="mt-6 text-muted">Çevrim içi randevu henüz açılmadı.</p>
    </section>
  );
}
