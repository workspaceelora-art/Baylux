import type { Metadata, Viewport } from "next";
import { CartProvider } from "@/components/cart/CartProvider";
import { SITE_URL } from "@/lib/config";
import { getSettings } from "@/lib/data";
import { I18nProvider } from "@/lib/i18n/client";
import { getI18n } from "@/lib/i18n/server";
import "@fontsource/cormorant-garamond/300.css";
import "@fontsource/cormorant-garamond/400.css";
import "@fontsource/cormorant-garamond/400-italic.css";
import "@fontsource/jost/300.css";
import "@fontsource/jost/400.css";
import "@fontsource/ibm-plex-sans-arabic/arabic-300.css";
import "@fontsource/ibm-plex-sans-arabic/arabic-400.css";
import "@fontsource/noto-kufi-arabic/arabic-300.css";
import "@fontsource/noto-kufi-arabic/arabic-400.css";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const { t, locale } = await getI18n();
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: t.meta.title, template: "%s — BAYLUX Watches" },
    description: t.meta.description,
    applicationName: "BAYLUX Watches",
    openGraph: {
      type: "website",
      siteName: "BAYLUX Watches",
      title: t.meta.title,
      description: t.meta.description,
      locale: locale === "ar" ? "ar_MA" : locale === "en" ? "en_GB" : "fr_MA",
      images: [{ url: "/og.png", width: 1200, height: 630, alt: "BAYLUX Watches" }],
    },
    twitter: { card: "summary_large_image", title: t.meta.title, description: t.meta.description, images: ["/og.png"] },
    icons: { icon: "/favicon.svg" },
  };
}

export const viewport: Viewport = { themeColor: "#000000", width: "device-width", initialScale: 1 };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [{ locale, dir }, settings] = await Promise.all([getI18n(), getSettings()]);
  return (
    <html lang={locale} dir={dir}>
      <body>
        <noscript><style>{`.reveal{opacity:1!important;transform:none!important}`}</style></noscript>
        <I18nProvider locale={locale} enabled={settings.enabled_languages}>
          <CartProvider>{children}</CartProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
