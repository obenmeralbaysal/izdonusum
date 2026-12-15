"use client";

import { useEffect, useState, type FormEvent } from "react";

type Session = { authenticated: boolean; csrf: string };
type Item = { id: number; service_name?: string; start_time?: string; package?: { package_name: string }; max_appointments?: number; used_appointments?: number };
type Contact = { name: string; email?: string; phone?: string };
type View = "randevular" | "paketler" | "randevu";
const labels = { randevular: "Randevularım", paketler: "Paketlerim", randevu: "Randevu al" };
const formatDate = new Intl.DateTimeFormat("tr-TR", { dateStyle: "long", timeStyle: "short", timeZone: "Europe/Istanbul" });

export default function Portal() {
  const [session, setSession] = useState<Session | null>(null);
  const [notice, setNotice] = useState("");
  const [view, setView] = useState<View | null>(null);
  const [items, setItems] = useState<Item[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [busy, setBusy] = useState(false);
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);

  async function refresh() {
    const r = await fetch("/kurum-oturumu", { headers: { Accept: "application/json" }, cache: "no-store" });
    if (!r.ok) throw new Error();
    setSession(await r.json());
  }
  useEffect(() => { refresh().catch(() => setNotice("Randevu hizmetine şu anda bağlanılamıyor.")); }, []);

  async function perform(action: View | "giris" | "cikis", credentials?: FormData, requestedPage = 1) {
    if (!session || busy) return;
    setBusy(true); setNotice(""); setView(null); setItems([]); setContacts([]);
    try {
      const body = Object.fromEntries(credentials || []);
      const r = await fetch("/kurum-oturumu", { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json", "X-CSRF-TOKEN": session.csrf }, body: JSON.stringify({ ...body, action, page: requestedPage }) });
      if (r.status === 401 || r.status === 419) {
        await refresh();
        throw new Error(action === "giris" ? "E-posta veya parola doğrulanamadı." : "Oturumunuzu yenileyin.");
      }
      if (r.status === 403) throw new Error("Bu işlem için kuruma bağlı danışan erişimi gerekiyor.");
      if (r.status === 429) throw new Error("Çok sayıda deneme yapıldı. Bir süre sonra tekrar deneyin.");
      if (!r.ok && !(action === "randevu" && r.status === 409)) throw new Error("Randevu hizmetine şu anda ulaşılamıyor.");
      const data = await r.json();
      if (action === "giris" || action === "cikis") { setSession(data); return; }
      setView(action);
      if (action === "randevu") {
        setNotice(data.message); setContacts(data.business?.contacts || []);
      } else {
        setItems(action === "paketler" ? data : data.data);
        setPage(data.current_page || 1); setLastPage(data.last_page || 1);
      }
    } catch (e) { setNotice(e instanceof Error ? e.message : "Bağlantı kurulamadı."); }
    finally { setBusy(false); }
  }

  function login(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    void perform("giris", new FormData(e.currentTarget));
  }
  return <div className="mt-6">
    {notice && <p aria-live="polite" className="mb-4 text-muted">{notice}</p>}
    {!session ? !notice && <p>Oturum yükleniyor…</p> : !session.authenticated ? <>
      <p className="mb-5 text-muted">Kuruma bağlı KaçtaNerde danışan hesabınızla giriş yapın.</p>
      <form onSubmit={login} className="grid gap-4">
        <label>E-posta<input type="email" required autoComplete="username" name="email" className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2" /></label>
        <label>Parola<input type="password" required autoComplete="current-password" name="password" className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2" /></label>
        <button className="brand-button rounded-full px-5 py-3" disabled={busy}>Giriş yap</button>
      </form></> : <>
      <div className="flex flex-wrap gap-2">{(["randevular", "paketler", "randevu"] as const).map(key =>
        <button className="brand-button rounded-full px-4 py-2" key={key} onClick={() => perform(key)} disabled={busy}>{labels[key]}</button>)}</div>
      {view && <section className="mt-6 border-t border-line py-5"><h2 className="font-display text-3xl">{labels[view]}</h2>
        {view !== "randevu" && !items.length && <p className="mt-3">Kayıt bulunmuyor.</p>}
        <ul>{items.map(item => <li className="mt-3" key={item.id}>{view === "randevular"
          ? <>{item.service_name} {item.start_time && formatDate.format(new Date(item.start_time))}</>
          : <>{item.package?.package_name} · Kullanılan hak {item.used_appointments ?? 0} / {item.max_appointments ?? "—"}</>}</li>)}</ul>
        {view === "randevular" && lastPage > 1 && <div className="mt-3 flex gap-5"><button disabled={busy || page <= 1} onClick={() => perform("randevular", undefined, page-1)}>Önceki</button><span>{page} / {lastPage}</span><button disabled={busy || page >= lastPage} onClick={() => perform("randevular", undefined, page+1)}>Sonraki</button></div>}
        {view === "randevu" && contacts.length === 0 && <p className="mt-3">Kurumun yayımlanmış ofis iletişim bilgisi bulunmuyor.</p>}
        {contacts.map((c, i) => <div className="mt-4 grid gap-1" key={i}><strong>{c.name}</strong>{c.phone && <a href={"tel:"+c.phone}>{c.phone}</a>}{c.email && <a href={"mailto:"+c.email}>{c.email}</a>}</div>)}
      </section>}
      <button className="mt-5 text-sm underline" disabled={busy} onClick={() => perform("cikis")}>Oturumu kapat</button>
    </>}
  </div>;
}
