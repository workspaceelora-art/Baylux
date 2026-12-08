"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { saveSettings } from "@/app/admin/actions";
import type { Locale, Settings } from "@/lib/types";
import { ImageUploader } from "./ImageUploader";

const LANGS: { key: Locale; label: string }[] = [{ key: "fr", label: "🇫🇷 Français" }, { key: "ar", label: "🇲🇦 العربية (RTL)" }, { key: "en", label: "🇬🇧 English" }];

export function SettingsForm({ settings }: { settings: Settings }) {
  const router = useRouter();
  const [s, setS] = useState({ ...settings, shipping_fee: String(settings.shipping_fee) });
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();
  const set = <K extends keyof typeof s>(k: K, v: (typeof s)[K]) => setS((prev) => ({ ...prev, [k]: v }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    start(async () => {
      const res = await saveSettings({
        whatsapp_number: s.whatsapp_number, contact_email: s.contact_email ?? "", contact_phone: s.contact_phone ?? "", address: s.address ?? "",
        instagram_url: s.instagram_url ?? "", facebook_url: s.facebook_url ?? "", tiktok_url: s.tiktok_url ?? "",
        logo_url: s.logo_url, shipping_fee: Number(s.shipping_fee || 0), enabled_languages: s.enabled_languages, default_language: s.default_language,
      });
      setMsg(res.ok ? { ok: true, text: "Settings saved — the website is updated." } : { ok: false, text: res.error });
      if (res.ok) router.refresh();
    });
  };

  const section = "border border-mist-200 bg-paper p-5 md:p-6";
  const field = (k: "contact_email" | "contact_phone" | "address" | "instagram_url" | "facebook_url" | "tiktok_url", label: string, type = "text") => (
    <div><label className="label" htmlFor={`st-${k}`}>{label}</label><input id={`st-${k}`} type={type} className="input" value={s[k] ?? ""} onChange={(e) => set(k, e.target.value)} /></div>
  );

  return (
    <form onSubmit={submit} className="space-y-6">
      <div className={section}>
        <h2 className="mb-1 text-[11px] uppercase tracking-wide2">WhatsApp</h2>
        <p className="mb-5 text-xs text-mist-500">Number used by the floating WhatsApp button, order confirmations and the customer area. International format, digits only (e.g. 212612345678).</p>
        <input className="input max-w-sm" inputMode="numeric" value={s.whatsapp_number} onChange={(e) => set("whatsapp_number", e.target.value)} aria-label="WhatsApp number" />
        <a href={`https://wa.me/${s.whatsapp_number.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-xs underline underline-offset-4">Test this number</a>
      </div>

      <div className={section}>
        <h2 className="mb-5 text-[11px] uppercase tracking-wide2">Contact information (footer)</h2>
        <div className="grid gap-5 md:grid-cols-2">
          {field("contact_phone", "Phone", "tel")}
          {field("contact_email", "Email", "email")}
          <div className="md:col-span-2">{field("address", "Address")}</div>
          {field("instagram_url", "Instagram URL", "url")}
          {field("facebook_url", "Facebook URL", "url")}
          {field("tiktok_url", "TikTok URL", "url")}
        </div>
      </div>

      <div className={section}>
        <h2 className="mb-1 text-[11px] uppercase tracking-wide2">Logo</h2>
        <p className="mb-5 text-xs text-mist-500">Leave empty to use the typographic BAYLUX WATCHES logo. Use a transparent PNG or WebP.</p>
        <ImageUploader single value={s.logo_url ? [s.logo_url] : []} onChange={(v) => set("logo_url", v[0] ?? null)} folder="branding" />
      </div>

      <div className={section}>
        <h2 className="mb-5 text-[11px] uppercase tracking-wide2">Languages</h2>
        <div className="space-y-3">
          {LANGS.map((l) => (
            <div key={l.key} className="flex flex-wrap items-center justify-between gap-3 border-b border-mist-100 pb-3">
              <label className="flex cursor-pointer items-center gap-3 text-sm">
                <input type="checkbox" className="h-4 w-4 accent-black" checked={s.enabled_languages.includes(l.key)}
                  onChange={(e) => set("enabled_languages", e.target.checked ? [...s.enabled_languages, l.key] : s.enabled_languages.filter((x) => x !== l.key))} />
                {l.label}
              </label>
              <label className="flex cursor-pointer items-center gap-2 text-xs text-mist-600">
                <input type="radio" name="default_language" className="accent-black" checked={s.default_language === l.key} onChange={() => set("default_language", l.key)} /> Default
              </label>
            </div>
          ))}
        </div>
        <p className="mt-3 text-xs text-mist-500">Visitors see the default language first; their choice is remembered on their device and account.</p>
      </div>

      <div className={section}>
        <h2 className="mb-1 text-[11px] uppercase tracking-wide2">Delivery fee</h2>
        <p className="mb-5 text-xs text-mist-500">Added to every order. Set 0 for free delivery.</p>
        <div className="flex max-w-xs items-center gap-2"><input type="number" min={0} step="0.01" className="input" value={s.shipping_fee} onChange={(e) => set("shipping_fee", e.target.value)} aria-label="Delivery fee" /><span className="text-sm">DH</span></div>
      </div>

      <div className="sticky bottom-4 z-10 flex items-center gap-4 border border-mist-200 bg-paper p-4 shadow-lg">
        <button className="btn" disabled={pending}>{pending ? "Saving…" : "Save settings"}</button>
        {msg && <p className={`text-sm ${msg.ok ? "" : "underline"}`} role="status">{msg.text}</p>}
      </div>
    </form>
  );
}
