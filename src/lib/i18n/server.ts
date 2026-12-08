import "server-only";
import { cookies } from "next/headers";
import { LANG_COOKIE } from "../config";
import { getSettings } from "../data";
import type { Locale } from "../types";
import { dictionaries } from "./dictionaries";

export async function getLocale(): Promise<Locale> {
  const settings = await getSettings();
  const enabled = settings.enabled_languages;
  const fromCookie = (await cookies()).get(LANG_COOKIE)?.value as Locale | undefined;
  if (fromCookie && enabled.includes(fromCookie)) return fromCookie;
  return enabled.includes(settings.default_language) ? settings.default_language : enabled[0] ?? "fr";
}

export async function getI18n() {
  const locale = await getLocale();
  return { locale, t: dictionaries[locale], dir: locale === "ar" ? ("rtl" as const) : ("ltr" as const) };
}
