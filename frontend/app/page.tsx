import type { Metadata } from "next";
import { getBrand, paperLogo } from "./brand";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const brand = await getBrand();
  return {
    title: "Yapım aşamasında",
    description: `${brand.name} web sitesi yapım aşamasında.`,
    robots: { index: false, follow: false },
  };
}

export default async function Home() {
  const brand = await getBrand();
  return (
    <section className="landing">
      {brand.logo && <img className={brand.logo === paperLogo ? "signature paper-logo" : "signature"} src={brand.logo} alt={brand.name} fetchPriority="high" />}
      <h1 className="font-display">Yapım aşamasında</h1>
    </section>
  );
}
