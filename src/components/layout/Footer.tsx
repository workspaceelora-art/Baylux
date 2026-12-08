import Link from "next/link";
import { whatsappLink } from "@/lib/format";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { Settings } from "@/lib/types";
import { FacebookIcon, InstagramIcon, TiktokIcon, WhatsAppIcon } from "../ui/Icons";
import { Logo } from "./Logo";

export function Footer({ t, settings }: { t: Dictionary; settings: Settings }) {
  const year = new Date().getFullYear();
  const socials = [
    { href: settings.instagram_url, label: "Instagram", Icon: InstagramIcon },
    { href: settings.facebook_url, label: "Facebook", Icon: FacebookIcon },
    { href: settings.tiktok_url, label: "TikTok", Icon: TiktokIcon },
  ].filter((s) => s.href);
  return (
    <footer className="bg-ink text-paper">
      <div className="container-luxe grid gap-12 py-16 md:grid-cols-12 md:py-24">
        <div className="md:col-span-4">
          <Logo logoUrl={settings.logo_url} light />
          <p className="mt-8 max-w-xs text-sm leading-relaxed text-paper/60">{t.footer.about}</p>
          <p className="mt-6 font-display text-lg italic text-paper/80">“Elegance Is In Every Second.”</p>
        </div>
        <div className="md:col-span-2">
          <h3 className="mb-6 text-[11px] uppercase tracking-luxe text-paper/50">{t.footer.shop}</h3>
          <ul className="space-y-3 text-sm text-paper/80">
            <li><Link className="hover:text-paper" href="/collections/men">{t.collection.men}</Link></li>
            <li><Link className="hover:text-paper" href="/collections/women">{t.collection.women}</Link></li>
            <li><Link className="hover:text-paper" href="/collections/all">{t.collection.all}</Link></li>
          </ul>
        </div>
        <div className="md:col-span-2">
          <h3 className="mb-6 text-[11px] uppercase tracking-luxe text-paper/50">{t.footer.help}</h3>
          <ul className="space-y-3 text-sm text-paper/80">
            <li><Link className="hover:text-paper" href="/account">{t.nav.account}</Link></li>
            <li><Link className="hover:text-paper" href="/cart">{t.nav.cart}</Link></li>
            <li><Link className="hover:text-paper" href="/reviews">{t.nav.reviews}</Link></li>
          </ul>
        </div>
        <div className="md:col-span-4">
          <h3 className="mb-6 text-[11px] uppercase tracking-luxe text-paper/50">{t.footer.contact}</h3>
          <ul className="space-y-3 text-sm text-paper/80">
            {settings.contact_phone && <li dir="ltr" className="rtl:text-end"><a className="hover:text-paper" href={`tel:${settings.contact_phone.replace(/\s/g, "")}`}>{settings.contact_phone}</a></li>}
            {settings.contact_email && <li><a className="hover:text-paper" href={`mailto:${settings.contact_email}`}>{settings.contact_email}</a></li>}
            {settings.address && <li>{settings.address}</li>}
            <li>
              <a className="inline-flex items-center gap-2 hover:text-paper" href={whatsappLink(settings.whatsapp_number, t.common.whatsappHello)} target="_blank" rel="noopener noreferrer">
                <WhatsAppIcon size={16} /> {t.footer.whatsapp}
              </a>
            </li>
          </ul>
          {socials.length > 0 && (
            <>
              <h3 className="mb-4 mt-10 text-[11px] uppercase tracking-luxe text-paper/50">{t.footer.follow}</h3>
              <div className="flex gap-3">
                {socials.map(({ href, label, Icon }) => (
                  <a key={label} href={href!} target="_blank" rel="noopener noreferrer" aria-label={label}
                    className="flex h-10 w-10 items-center justify-center border border-paper/20 transition-colors hover:border-paper hover:bg-paper hover:text-ink">
                    <Icon size={17} />
                  </a>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
      <div className="border-t border-paper/10">
        <div className="container-luxe flex flex-col items-center justify-between gap-2 py-6 text-[10px] uppercase tracking-wide2 text-paper/40 md:flex-row">
          <span>© {year} BAYLUX Watches. {t.footer.rights}</span>
          <span dir="ltr">BAYLUX — WATCHES</span>
        </div>
      </div>
    </footer>
  );
}
