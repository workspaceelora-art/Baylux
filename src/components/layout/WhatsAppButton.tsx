"use client";
import { whatsappLink } from "@/lib/format";
import { useI18n } from "@/lib/i18n/client";
import { WhatsAppIcon } from "../ui/Icons";

export function WhatsAppButton({ number }: { number: string }) {
  const { t } = useI18n();
  if (!number) return null;
  return (
    <a href={whatsappLink(number, t.common.whatsappHello)} target="_blank" rel="noopener noreferrer" aria-label={t.common.whatsappAria}
      className="group fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-ink text-paper shadow-[0_10px_30px_-8px_rgba(0,0,0,.45)] ring-1 ring-white/10 transition-transform duration-500 ease-luxe hover:scale-105 md:bottom-8 md:right-8">
      <WhatsAppIcon size={26} />
      <span className="pointer-events-none absolute inset-0 rounded-full ring-1 ring-ink/30 transition-transform duration-1000 group-hover:scale-125 group-hover:opacity-0" />
    </a>
  );
}
