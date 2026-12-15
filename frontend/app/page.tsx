import Link from "next/link";

export default function Home() {
  return (
    <div className="py-7 sm:py-12">
      <section className="landscape flex min-h-80 flex-col justify-center rounded-2xl px-7 py-14 sm:min-h-96 sm:px-14">
        <h1 className="font-display text-6xl leading-none sm:text-8xl">İz Dönüşüm</h1>
        <p className="mt-5 max-w-xs text-base sm:text-lg">Video eğitimleri ve uzman randevuları.</p>
      </section>
      <div className="my-7 grid gap-4 sm:grid-cols-2">
        <Link href="/akademi" className="group border-t border-line py-5">
          <span className="flex items-center justify-between font-display text-4xl">Akademi <span aria-hidden="true" className="text-2xl group-hover:translate-x-1">↗</span></span>
          <span className="mt-2 block text-muted">Video eğitimlerini incele.</span>
        </Link>
        <Link href="/randevu" className="group border-t border-line py-5">
          <span className="flex items-center justify-between font-display text-4xl">Randevu <span aria-hidden="true" className="text-2xl group-hover:translate-x-1">↗</span></span>
          <span className="mt-2 block text-muted">Randevu bilgilerine ulaş.</span>
        </Link>
      </div>
    </div>
  );
}
