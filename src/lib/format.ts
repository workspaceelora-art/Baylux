import type { Locale, Translated } from "./types";

/** Picks the text for the current language, falling back to French, then English. */
export function tr(value: Translated | null | undefined, locale: Locale): string {
  if (!value) return "";
  return value[locale] || value.fr || value.en || value.ar || "";
}

/** Deterministic price formatting (identical on server and browser). Currency: Moroccan dirham. */
export function formatPrice(amount: number, locale: Locale): string {
  const n = Math.round(Number(amount) * 100) / 100;
  const [int, dec] = n.toFixed(2).split(".");
  const sep = locale === "en" ? "," : " ";
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, sep);
  const body = dec === "00" ? grouped : `${grouped}${locale === "en" ? "." : ","}${dec}`;
  if (locale === "en") return `MAD ${body}`;
  if (locale === "ar") return `${body} د.م.`;
  return `${body} DH`;
}

export function formatDate(iso: string, locale: Locale, withTime = false): string {
  const d = new Date(iso);
  const tag = locale === "ar" ? "ar-MA" : locale === "en" ? "en-GB" : "fr-FR";
  return d.toLocaleDateString(tag, {
    day: "2-digit",
    month: "short",
    year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
    timeZone: "Africa/Casablanca",
  });
}

export function whatsappLink(number: string, message?: string) {
  const digits = (number || "").replace(/\D/g, "");
  return `https://wa.me/${digits}${message ? `?text=${encodeURIComponent(message)}` : ""}`;
}

export function slugify(input: string) {
  return input
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

/** Moroccan or international phone: digits/spaces, optional leading +, 8–20 chars. */
export const PHONE_RE = /^\+?[0-9 ]{8,20}$/;
export function normalizePhone(p: string) {
  return p.replace(/[^\d+ ]/g, "").replace(/\s+/g, " ").trim();
}
