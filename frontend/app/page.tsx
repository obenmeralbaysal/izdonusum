import type { Metadata } from "next";
import { getBrand } from "./brand";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const brand = await getBrand();
  return {
    title: "Yapım aşamasında",
    description: `${brand.name} web sitesi yapım aşamasında.`,
    robots: { index: false, follow: false },
  };
}

export default function Home() {
  return (
    <section className="landscape my-6 flex min-h-[62svh] flex-col items-start justify-center rounded-2xl px-7 py-16 sm:my-10 sm:px-16">
      <h1 className="max-w-[9ch] font-display text-6xl leading-[0.95] sm:text-8xl">Yapım aşamasında</h1>
    </section>
  );
}
