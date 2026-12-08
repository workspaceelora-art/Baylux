import { CartDrawer } from "@/components/cart/CartDrawer";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { WhatsAppButton } from "@/components/layout/WhatsAppButton";
import { isSupabaseConfigured } from "@/lib/config";
import { getSettings } from "@/lib/data";
import { getI18n } from "@/lib/i18n/server";

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const [{ t }, settings] = await Promise.all([getI18n(), getSettings()]);
  return (
    <>
      {!isSupabaseConfigured && (
        <div className="bg-mist-100 px-4 py-2 text-center text-[11px] text-mist-600">{t.common.demo}</div>
      )}
      <Header logoUrl={settings.logo_url} />
      <main className="min-h-[60vh]">{children}</main>
      <Footer t={t} settings={settings} />
      <WhatsAppButton number={settings.whatsapp_number} />
      <CartDrawer />
    </>
  );
}
