"use client";
import { createContext, useContext } from "react";
import type { Locale } from "../types";
import { dictionaries, type Dictionary } from "./dictionaries";

const I18nContext = createContext<{ locale: Locale; t: Dictionary; enabled: Locale[] }>({
  locale: "fr",
  t: dictionaries.fr,
  enabled: ["fr", "ar", "en"],
});

export function I18nProvider({ locale, enabled, children }: { locale: Locale; enabled: Locale[]; children: React.ReactNode }) {
  return <I18nContext.Provider value={{ locale, t: dictionaries[locale], enabled }}>{children}</I18nContext.Provider>;
}

export const useI18n = () => useContext(I18nContext);
