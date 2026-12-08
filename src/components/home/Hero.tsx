"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { tr } from "@/lib/format";
import { useI18n } from "@/lib/i18n/client";
import type { Banner } from "@/lib/types";

type Slide = { id: string; image: string; mobileImage?: string; title: string; subtitle: string; link: string };

export function Hero({ banners }: { banners: Banner[] }) {
  const { t, locale } = useI18n();
  const slides: Slide[] = banners.length
    ? banners.map((b) => ({
        id: b.id,
        image: b.image_url,
        title: tr(b.title, locale) || t.hero.title,
        subtitle: tr(b.subtitle, locale) || t.hero.subtitle,
        link: b.link || "/collections/all",
      }))
    : [{ id: "default", image: "/images/watches/hero.svg", mobileImage: "/images/watches/hero-mobile.svg", title: t.hero.title, subtitle: t.hero.subtitle, link: "/collections/all" }];

  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (slides.length < 2) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % slides.length), 6500);
    return () => clearInterval(id);
  }, [slides.length]);

  return (
    <section className="relative h-[calc(100svh-110px)] min-h-[560px] overflow-hidden bg-ink text-paper md:h-[calc(100vh-122px)] md:max-h-[900px]">
      {slides.map((s, i) => (
        <div key={s.id} className={`absolute inset-0 transition-opacity duration-[1600ms] ease-luxe ${i === index ? "opacity-100" : "opacity-0"}`} aria-hidden={i !== index}>
          {s.mobileImage ? (
            <>
              <Image src={s.mobileImage} alt="" fill priority={i === 0} unoptimized className="object-cover md:hidden" />
              <Image src={s.image} alt="" fill priority={i === 0} unoptimized className="hidden object-cover md:block" />
            </>
          ) : (
            <Image src={s.image} alt="" fill priority={i === 0} sizes="100vw" unoptimized={s.image.endsWith(".svg")} className={`object-cover transition-transform duration-[8000ms] ease-out ${i === index ? "scale-105" : "scale-100"}`} />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/50 to-transparent md:bg-gradient-to-r md:from-ink/85 md:via-ink/30 md:to-transparent rtl:md:bg-gradient-to-l" />
        </div>
      ))}
      <div className="container-luxe relative flex h-full flex-col justify-end pb-24 md:justify-center md:pb-0">
        {slides.map((s, i) =>
          i === index ? (
            <div key={s.id} className="max-w-2xl">
              <p className="mb-6 animate-fadeIn text-[10px] uppercase tracking-luxe text-paper/60">BAYLUX — WATCHES</p>
              <h1 className="animate-fadeUp font-display text-[2.6rem] font-light leading-[1.05] tracking-wide sm:text-6xl lg:text-7xl">{s.title}</h1>
              <p className="mt-6 animate-fadeUp text-base font-light text-paper/80 [animation-delay:150ms] md:text-lg">{s.subtitle}</p>
              <div className="mt-10 animate-fadeUp [animation-delay:300ms]">
                <Link href={s.link} className="btn-light">{t.hero.cta}</Link>
              </div>
            </div>
          ) : null,
        )}
        {slides.length > 1 && (
          <div className="absolute bottom-8 end-5 flex gap-2 sm:end-8 lg:end-12">
            {slides.map((s, i) => (
              <button key={s.id} onClick={() => setIndex(i)} aria-label={`${i + 1}`} className={`h-px transition-all duration-700 ${i === index ? "w-12 bg-paper" : "w-6 bg-paper/40"}`} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
