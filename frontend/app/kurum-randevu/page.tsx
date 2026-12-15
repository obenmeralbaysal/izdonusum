import type { Metadata } from "next";
import Portal from "./portal";

export const metadata: Metadata = { title: "Randevu", robots: { index: false, follow: false } };

export default function BookingPortal() {
  return <section className="mx-auto max-w-xl py-12 sm:py-20">
    <h1 className="font-display text-6xl">Randevu</h1>
    <Portal />
  </section>;
}
