"use client";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { setLanguage } from "@/app/actions";
import { useI18n } from "@/lib/i18n/client";
import type { Locale } from "@/lib/types";
import { ChevronDown } from "../ui/Icons";

const LABELS: Record<Locale, { short: string; name: string; flag: string }> = {
  fr: { short: "FR", name: "Français", flag: "🇫🇷" },
  ar: { short: "AR", name: "العربية", flag: "🇲🇦" },
  en: { short: "EN", name: "English", flag: "🇬🇧" },
};

export function LanguageSwitcher({ variant = "dropdown" }: { variant?: "dropdown" | "inline" }) {
  const { locale, enabled, t } = useI18n();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const close = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, []);

  const choose = (l: Locale) => {
    setOpen(false);
    if (l === locale) return;
    start(async () => {
      await setLanguage(l);
      router.refresh();
    });
  };

  if (enabled.length < 2) return null;

  if (variant === "inline") {
    return (
      <div className="flex gap-2" role="group" aria-label={t.nav.language}>
        {enabled.map((l) => (
          <button key={l} onClick={() => choose(l)} disabled={pending}
            className={`flex-1 border px-3 py-3 text-xs tracking-wide2 transition-colors ${l === locale ? "border-ink bg-ink text-paper" : "border-mist-300 text-ink"}`}>
            <span className="me-1.5">{LABELS[l].flag}</span>{LABELS[l].name}
          </button>
        ))}
      </div>
    );
  }

  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen((v) => !v)} aria-haspopup="listbox" aria-expanded={open} aria-label={t.nav.language}
        className={`flex items-center gap-1.5 py-2 text-[11px] tracking-wide2 transition-opacity ${pending ? "opacity-40" : ""}`}>
        <span aria-hidden>{LABELS[locale].flag}</span>
        <span>{LABELS[locale].short}</span>
        <ChevronDown size={12} />
      </button>
      <ul role="listbox" className={`absolute end-0 top-full z-50 mt-2 min-w-[160px] border border-mist-200 bg-paper py-1 shadow-[0_12px_40px_-12px_rgba(0,0,0,.18)] transition-all duration-300 ease-luxe ${open ? "visible translate-y-0 opacity-100" : "invisible -translate-y-1 opacity-0"}`}>
        {enabled.map((l) => (
          <li key={l}>
            <button role="option" aria-selected={l === locale} onClick={() => choose(l)}
              className={`flex w-full items-center gap-3 px-4 py-2.5 text-start text-sm hover:bg-mist-50 ${l === locale ? "font-normal" : "text-mist-600"}`}>
              <span aria-hidden>{LABELS[l].flag}</span>{LABELS[l].name}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
