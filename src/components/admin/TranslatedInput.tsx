"use client";
import { useState } from "react";

export type Tri = { fr: string; en: string; ar: string };
const LANGS: { key: keyof Tri; label: string }[] = [{ key: "fr", label: "FR" }, { key: "ar", label: "AR" }, { key: "en", label: "EN" }];

/** One field, three languages (tabs). French is the default language. */
export function TranslatedInput({ label, value, onChange, multiline, rows = 4, required, hint }: { label: string; value: Tri; onChange: (v: Tri) => void; multiline?: boolean; rows?: number; required?: boolean; hint?: string }) {
  const [lang, setLang] = useState<keyof Tri>("fr");
  const props = {
    value: value[lang],
    dir: lang === "ar" ? ("rtl" as const) : ("ltr" as const),
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange({ ...value, [lang]: e.target.value }),
    className: "input",
    placeholder: lang === "fr" ? "Français" : lang === "ar" ? "العربية" : "English",
  };
  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <span className="label mb-0">{label}{required && " *"}</span>
        <div className="flex border border-mist-300">
          {LANGS.map((l) => (
            <button type="button" key={l.key} onClick={() => setLang(l.key)}
              className={`px-2.5 py-1 text-[10px] tracking-wide2 ${lang === l.key ? "bg-ink text-paper" : value[l.key]?.trim() ? "text-ink" : "text-mist-400"}`}>
              {l.label}{!value[l.key]?.trim() && "·"}
            </button>
          ))}
        </div>
      </div>
      {multiline ? <textarea rows={rows} {...props} /> : <input {...props} />}
      {hint && <p className="mt-1 text-xs text-mist-500">{hint}</p>}
    </div>
  );
}

export const tri = (v?: Partial<Tri> | null): Tri => ({ fr: v?.fr ?? "", en: v?.en ?? "", ar: v?.ar ?? "" });
