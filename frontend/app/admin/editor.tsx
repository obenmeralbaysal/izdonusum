"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import type { Brand } from "../brand";

type Session = { authenticated: boolean; csrf: string };
const base = "/api/yonetim/";
const field = "mt-1 w-full rounded-lg border border-line bg-white px-3 py-2";
const button = "rounded-full bg-ink px-5 py-2.5 text-white disabled:opacity-50";

function usePreview(file: File | null, saved: string | null) {
  const [local, setLocal] = useState<string | null>(null);
  useEffect(() => {
    if (!file) { setLocal(null); return; }
    const uri = URL.createObjectURL(file);
    setLocal(uri);
    return () => URL.revokeObjectURL(uri);
  }, [file]);
  return local || saved;
}

export default function BrandEditor({ initial }: { initial: Brand }) {
  const router = useRouter();
  const [session, setSession] = useState<Session | null>(null);
  const [brand, setBrand] = useState(initial);
  const [logo, setLogo] = useState<File | null>(null);
  const [favicon, setFavicon] = useState<File | null>(null);
  const [removeLogo, setRemoveLogo] = useState(false);
  const [removeIcon, setRemoveIcon] = useState(false);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [formVersion, setFormVersion] = useState(0);
  const preview = usePreview(logo, removeLogo ? null : brand.logo);
  const icon = usePreview(favicon, removeIcon ? null : brand.favicon);

  async function loadSession() {
    const res = await fetch(base + "oturum", { cache: "no-store", headers: { Accept: "application/json" } });
    if (!res.ok) throw new Error();
    setSession(await res.json());
  }
  useEffect(() => { loadSession().catch(() => setNotice("Oturum açılamadı. Sayfayı yenileyin.")); }, []);

  async function submit(event: FormEvent<HTMLFormElement>, action: "giris" | "cikis" | "marka") {
    event.preventDefault();
    if (!session || busy) return;
    const body = new FormData(event.currentTarget);
    setBusy(true);
    setNotice("");
    try {
      const res = await fetch(base + action, { method: "POST", headers: { "X-CSRF-TOKEN": session.csrf, Accept: "application/json" }, body });
      if (!res.ok) {
        if (res.status === 401 || res.status === 419) {
          await loadSession();
          throw new Error(action === "giris" ? "Parola doğrulanamadı." : "Oturumu yenileyip tekrar deneyin.");
        }
        if (res.status === 422) throw new Error("Alanları kontrol edin. Logoda PNG, JPEG veya WebP; faviconda kare PNG veya WebP kullanın.");
        throw new Error(res.status === 429 ? "Çok sayıda deneme yapıldı. Bir dakika sonra tekrar deneyin." : "İşlem tamamlanamadı.");
      }
      if (action === "marka") {
        setBrand(await res.json()); setLogo(null); setFavicon(null); setRemoveLogo(false); setRemoveIcon(false); setFormVersion(v => v + 1);
        setNotice("Marka ayarları kaydedildi."); router.refresh();
      } else {
        setSession(await res.json());
      }
    } catch (error) { setNotice(error instanceof Error ? error.message : "Bağlantı kurulamadı."); }
    finally { setBusy(false); }
  }

  return <div className="mt-7">
    <p role="status" aria-live="polite" className="mb-3 text-muted">{notice}</p>
    {!session ? <p>Oturum yükleniyor…</p> : !session.authenticated ? (
      <form onSubmit={e => submit(e, "giris")} className="grid max-w-sm gap-4">
        <label>Yönetici parolası<input required autoComplete="current-password" name="password" type="password" className={field} /></label>
        <button disabled={busy} className={button}>Giriş yap</button>
      </form>
    ) : <>
      <form onSubmit={e => submit(e, "marka")} className="grid gap-6" key={formVersion}>
        <div className="rounded-xl border border-line bg-white p-5" aria-label="Marka önizlemesi">
          <div className="flex items-center gap-3">{preview && <img alt="" className="max-h-12 max-w-32 object-contain" src={preview} />}
            <span className="font-display text-3xl">{brand.name}</span>
            {icon && <img alt="Favicon önizlemesi" src={icon} className="ml-auto size-6" />}
          </div>
          <div className="mt-4 flex h-4 overflow-hidden rounded" aria-hidden="true"><span className="w-2/3" style={{ background: brand.primary }} /><span className="w-1/3" style={{ background: brand.accent }} /></div>
        </div>
        <label>Marka adı<input className={field} required maxLength={80} name="name" value={brand.name} onChange={e => setBrand({ ...brand, name: e.target.value })} /></label>
        <div className="grid gap-4 sm:grid-cols-2">
          {(["primary", "accent"] as const).map(key => <label key={key} className="grid gap-2">{key === "primary" ? "Ana renk" : "Vurgu rengi"}<span className="flex items-center gap-3"><input name={key} type="color" value={brand[key]} onChange={e => setBrand({ ...brand, [key]: e.target.value })} />{brand[key]}</span></label>)}
        </div>
        <div><label>Logo <small>(PNG, JPEG, WebP · en fazla 512 KB)</small><input type="file" name="logo" accept="image/png,image/jpeg,image/webp" className={field} onChange={e => setLogo(e.target.files?.[0] || null)} /></label>
          {brand.logo && <label className="mt-2 flex gap-2"><input type="checkbox" name="remove_logo" value="1" checked={removeLogo} onChange={e => setRemoveLogo(e.target.checked)} />Logoyu kaldır</label>}</div>
        <div><label>Favicon <small>(kare PNG veya WebP · en fazla 128 KB, 512 × 512)</small><input type="file" name="favicon" accept="image/png,image/webp" className={field} onChange={e => setFavicon(e.target.files?.[0] || null)} /></label>
          {brand.favicon && <label className="mt-2 flex gap-2"><input type="checkbox" name="remove_favicon" value="1" checked={removeIcon} onChange={e => setRemoveIcon(e.target.checked)} />Faviconu kaldır</label>}</div>
        <button disabled={busy} className={button}>Değişiklikleri kaydet</button>
      </form>
      <form className="mt-5 text-center" onSubmit={e => submit(e, "cikis")}><button disabled={busy} className="text-sm underline">Oturumu kapat</button></form>
    </>}
  </div>;
}
