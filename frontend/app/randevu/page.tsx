import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { bookingUrl } from "./config";

export const metadata: Metadata = { title: "Randevu" };
export const dynamic = "force-dynamic";

export default function Booking() {
  const booking = bookingUrl();
  if (booking) redirect(booking);

  return (
    <section className="max-w-3xl py-14 sm:py-20">
      <Link className="back text-sm text-muted" href="/">← Ana sayfa</Link>
      <h1 className="mt-6 font-display text-6xl">Randevu</h1>
      <p className="mt-6 text-muted">Çevrim içi randevu henüz açılmadı.</p>
    </section>
  );
}
