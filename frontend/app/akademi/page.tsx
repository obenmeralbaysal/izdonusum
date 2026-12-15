import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Akademi" };
export const dynamic = "force-dynamic";

type Course = { slug: string; title: string; summary: string | null };

async function getCourses(): Promise<Course[] | null> {
  try {
    const response = await fetch("http://api/api/akademi/egitimler", {
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return null;
    return (await response.json()).data;
  } catch {
    return null;
  }
}

export default async function Academy() {
  const courses = await getCourses();
  return (
    <section className="max-w-3xl py-14 sm:py-20">
      <Link className="back text-sm text-muted" href="/">← Ana sayfa</Link>
      <h1 className="mt-6 font-display text-6xl">Akademi</h1>
      {courses?.length ? (
        <ul className="mt-10 divide-y divide-line border-y border-line">
          {courses.map((course) => (
            <li key={course.slug} className="py-5">
              <h2 className="font-display text-3xl">{course.title}</h2>
              {course.summary && <p className="mt-2 text-muted">{course.summary}</p>}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-6 text-muted">{courses === null
          ? "Eğitim listesi şu anda yüklenemiyor. Lütfen tekrar deneyin."
          : "Henüz yayımlanmış eğitim bulunmuyor."}</p>
      )}
    </section>
  );
}
