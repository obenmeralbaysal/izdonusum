import type { Metadata } from "next";
import BrandEditor from "./editor";
import { getBrand } from "../brand";

export const metadata: Metadata = { title: "Marka yönetimi", robots: { index: false, follow: false } };

export default async function Admin() {
  return <section className="mx-auto max-w-3xl py-10 sm:py-14">
    <h1 className="font-display text-5xl">Marka yönetimi</h1>
    <BrandEditor initial={await getBrand()} />
  </section>;
}
