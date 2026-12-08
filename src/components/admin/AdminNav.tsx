"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { adminSignOut } from "@/app/admin/actions";
import { CloseIcon, MenuIcon } from "../ui/Icons";

const LINKS = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/categories", label: "Categories" },
  { href: "/admin/reviews", label: "Reviews" },
  { href: "/admin/settings", label: "Settings" },
];

export function AdminNav({ email, pendingReviews, newOrders }: { email: string; pendingReviews: number; newOrders: number }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const active = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));
  const badge = (href: string) => (href === "/admin/reviews" ? pendingReviews : href === "/admin/orders" ? newOrders : 0);

  const nav = (
    <nav className="flex flex-col gap-1 p-4">
      {LINKS.map((l) => (
        <Link key={l.href} href={l.href} onClick={() => setOpen(false)}
          className={`flex items-center justify-between px-4 py-3 text-[12px] uppercase tracking-wide2 transition-colors ${active(l.href) ? "bg-paper text-ink" : "text-paper/70 hover:bg-paper/10 hover:text-paper"}`}>
          {l.label}
          {badge(l.href) > 0 && <span className={`min-w-5 rounded-full px-1.5 text-center text-[10px] ${active(l.href) ? "bg-ink text-paper" : "bg-paper text-ink"}`}>{badge(l.href)}</span>}
        </Link>
      ))}
    </nav>
  );

  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col bg-ink text-paper lg:flex">
        <div className="border-b border-paper/10 px-8 py-8">
          <p className="text-2xl tracking-[0.3em]" style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}>BAYLUX</p>
          <p className="mt-1 text-[8px] tracking-[0.6em] text-paper/60">ADMIN</p>
        </div>
        {nav}
        <div className="mt-auto border-t border-paper/10 p-6 text-xs text-paper/60">
          <p className="truncate">{email}</p>
          <div className="mt-3 flex gap-4">
            <Link href="/" target="_blank" className="underline underline-offset-4 hover:text-paper">View store</Link>
            <form action={adminSignOut}><button className="underline underline-offset-4 hover:text-paper">Sign out</button></form>
          </div>
        </div>
      </aside>
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between bg-ink px-4 text-paper lg:hidden">
        <button onClick={() => setOpen(true)} aria-label="Menu" className="p-2"><MenuIcon /></button>
        <p className="text-lg tracking-[0.3em]" style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}>BAYLUX</p>
        <form action={adminSignOut}><button className="p-2 text-[10px] uppercase tracking-wide2">Exit</button></form>
      </header>
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-ink/50" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-64 bg-ink text-paper">
            <div className="flex items-center justify-between border-b border-paper/10 px-6 py-4">
              <span className="text-[10px] uppercase tracking-luxe text-paper/60">Menu</span>
              <button onClick={() => setOpen(false)} aria-label="Close" className="p-1"><CloseIcon /></button>
            </div>
            {nav}
            <p className="truncate px-8 text-xs text-paper/50">{email}</p>
          </aside>
        </div>
      )}
    </>
  );
}
