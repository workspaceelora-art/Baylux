"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useI18n } from "@/lib/i18n/client";
import { useCart } from "../cart/CartProvider";
import { BagIcon, CloseIcon, MenuIcon, UserIcon } from "../ui/Icons";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { Logo } from "./Logo";

export function Header({ logoUrl }: { logoUrl: string | null }) {
  const { t } = useI18n();
  const { count, ready, setDrawerOpen } = useCart();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => setMenuOpen(false), [pathname]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [menuOpen]);

  const links = [
    { href: "/collections/men", label: t.nav.men },
    { href: "/collections/women", label: t.nav.women },
    { href: "/collections/all?sort=newest", label: t.nav.newArrivals, match: "/collections/all" },
    { href: "/reviews", label: t.nav.reviews },
  ];
  const isActive = (href: string, match?: string) => pathname.startsWith(match ?? href.split("?")[0]);

  return (
    <>
      <div className="bg-ink px-3 py-2.5 text-center text-[9px] uppercase tracking-wide2 text-paper/80 sm:text-[10px] sm:tracking-luxe">
        {t.home.servicesDelivery} <span className="mx-2 opacity-40">·</span> {t.home.servicesCod}
      </div>
      <header className={`sticky top-0 z-40 border-b bg-paper/95 backdrop-blur transition-[border-color,box-shadow] duration-500 ${scrolled ? "border-mist-200 shadow-[0_8px_30px_-20px_rgba(0,0,0,.25)]" : "border-transparent"}`}>
        <div className="container-luxe grid h-[72px] grid-cols-[1fr_auto_1fr] items-center md:h-[88px]">
          <div className="flex items-center gap-8">
            <button className="-ms-2 p-2 lg:hidden" onClick={() => setMenuOpen(true)} aria-label={t.nav.menu} aria-expanded={menuOpen}>
              <MenuIcon size={22} />
            </button>
            <nav className="hidden items-center gap-8 lg:flex" aria-label="Main">
              {links.map((l) => (
                <Link key={l.href} href={l.href} aria-current={isActive(l.href, l.match) ? "page" : undefined}
                  className="link-underline text-[11px] uppercase tracking-wide2">
                  {l.label}
                </Link>
              ))}
            </nav>
          </div>
          <Logo logoUrl={logoUrl} />
          <div className="flex items-center justify-end gap-3 sm:gap-5">
            <div className="hidden sm:block"><LanguageSwitcher /></div>
            <Link href="/account" aria-label={t.nav.account} className="hidden p-1.5 sm:block"><UserIcon /></Link>
            <button onClick={() => setDrawerOpen(true)} aria-label={t.nav.cart} className="relative -me-1.5 p-1.5">
              <BagIcon size={22} />
              {ready && count > 0 && (
                <span className="absolute -end-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-ink px-1 text-[10px] font-normal text-paper">
                  {count}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile menu */}
      <div className={`fixed inset-0 z-50 lg:hidden ${menuOpen ? "" : "pointer-events-none"}`} aria-hidden={!menuOpen}>
        <div className={`absolute inset-0 bg-ink/40 transition-opacity duration-500 ${menuOpen ? "opacity-100" : "opacity-0"}`} onClick={() => setMenuOpen(false)} />
        <aside className={`absolute inset-y-0 start-0 flex w-[86%] max-w-sm flex-col bg-paper transition-transform duration-500 ease-luxe ${menuOpen ? "translate-x-0" : "-translate-x-full rtl:translate-x-full"}`}>
          <div className="flex h-[72px] items-center justify-between border-b border-mist-200 px-5">
            <Logo logoUrl={logoUrl} size="sm" />
            <button onClick={() => setMenuOpen(false)} aria-label={t.nav.close} className="p-2"><CloseIcon size={22} /></button>
          </div>
          <nav className="flex flex-col px-5 py-6">
            <Link href="/" className="border-b border-mist-100 py-4 font-display text-2xl font-light">{t.nav.home}</Link>
            {links.map((l) => (
              <Link key={l.href} href={l.href} className="border-b border-mist-100 py-4 font-display text-2xl font-light">{l.label}</Link>
            ))}
            <Link href="/account" className="flex items-center gap-3 py-5 text-[11px] uppercase tracking-wide2"><UserIcon size={18} />{t.nav.account}</Link>
          </nav>
          <div className="mt-auto border-t border-mist-200 p-5">
            <p className="label">{t.nav.language}</p>
            <LanguageSwitcher variant="inline" />
          </div>
        </aside>
      </div>
    </>
  );
}
