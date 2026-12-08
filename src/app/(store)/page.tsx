import Image from "next/image";
import Link from "next/link";
import { Hero } from "@/components/home/Hero";
import { ProductGrid } from "@/components/product/ProductCard";
import { ReviewCard } from "@/components/reviews/ReviewCard";
import { CashIcon, ChatIcon, TruckIcon, ArrowIcon } from "@/components/ui/Icons";
import { Reveal } from "@/components/ui/Reveal";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { Stars } from "@/components/ui/Stars";
import { getApprovedReviews, getBanners, getNewArrivals, getProducts } from "@/lib/data";
import { fmt } from "@/lib/i18n/dictionaries";
import { getI18n } from "@/lib/i18n/server";

export default async function HomePage() {
  const { t, locale } = await getI18n();
  const [banners, featured, newArrivals, bestSellers, reviews] = await Promise.all([
    getBanners(),
    getProducts({ featured: true, limit: 4 }),
    getNewArrivals(4),
    getProducts({ bestSeller: true, limit: 4 }),
    getApprovedReviews({ limit: 3 }),
  ]);

  const services = [
    { Icon: TruckIcon, label: t.home.servicesDelivery },
    { Icon: CashIcon, label: t.home.servicesCod },
    { Icon: ChatIcon, label: t.home.servicesSupport },
  ];

  return (
    <>
      <Hero banners={banners} />

      <section className="border-b border-mist-200">
        <div className="container-luxe grid grid-cols-3 divide-x divide-mist-200 rtl:divide-x-reverse">
          {services.map(({ Icon, label }) => (
            <div key={label} className="flex flex-col items-center gap-3 px-2 py-7 text-center md:flex-row md:justify-center md:gap-4 md:py-8">
              <Icon size={22} className="shrink-0 text-ink" />
              <span className="text-[10px] uppercase leading-relaxed tracking-wide2 text-mist-600 md:text-[11px]">{label}</span>
            </div>
          ))}
        </div>
      </section>

      {featured.length > 0 && (
        <section className="container-luxe py-20 md:py-28">
          <Reveal><SectionTitle eyebrow="BAYLUX" title={t.home.featured} sub={t.home.featuredSub} /></Reveal>
          <Reveal delay={100}><ProductGrid products={featured} locale={locale} t={t} /></Reveal>
        </section>
      )}

      <section className="container-luxe grid gap-4 pb-20 md:grid-cols-2 md:gap-6 md:pb-28">
        {[
          { href: "/collections/men", img: "/images/watches/collection-men.svg", title: t.home.menCollection, dark: true },
          { href: "/collections/women", img: "/images/watches/collection-women.svg", title: t.home.womenCollection, dark: false },
        ].map((c, i) => (
          <Reveal key={c.href} delay={i * 120}>
            <Link href={c.href} className="group relative block aspect-[4/5] overflow-hidden bg-mist-100 md:aspect-[5/6]">
              <Image src={c.img} alt={c.title} fill unoptimized sizes="(min-width:768px) 50vw, 100vw" className="object-cover transition-transform duration-[1800ms] ease-luxe group-hover:scale-[1.04]" />
              <div className={`absolute inset-0 bg-gradient-to-t ${c.dark ? "from-ink/80 via-ink/10" : "from-paper/90 via-paper/20"} to-transparent`} />
              <div className={`absolute inset-x-0 bottom-0 p-8 md:p-12 ${c.dark ? "text-paper" : "text-ink"}`}>
                <p className={`eyebrow mb-3 ${c.dark ? "text-paper/60" : ""}`}>BAYLUX</p>
                <h2 className="font-display text-4xl font-light md:text-5xl">{c.title}</h2>
                <span className="mt-6 inline-flex items-center gap-3 text-[11px] uppercase tracking-wide2">
                  {t.home.discover} <ArrowIcon size={16} className="transition-transform duration-500 group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
                </span>
              </div>
            </Link>
          </Reveal>
        ))}
      </section>

      {newArrivals.length > 0 && (
        <section className="bg-mist-50 py-20 md:py-28">
          <div className="container-luxe">
            <Reveal><SectionTitle eyebrow={t.product.new} title={t.home.newArrivals} sub={t.home.newArrivalsSub} /></Reveal>
            <Reveal delay={100}><ProductGrid products={newArrivals} locale={locale} t={t} /></Reveal>
            <div className="mt-14 text-center"><Link href="/collections/all?sort=newest" className="btn-outline">{t.home.viewAll}</Link></div>
          </div>
        </section>
      )}

      <section className="relative overflow-hidden bg-ink text-paper">
        <div className="relative aspect-[12/5] min-h-[420px] w-full">
          <Image src="/images/watches/editorial.svg" alt="" fill unoptimized sizes="100vw" className="object-cover opacity-50" />
          <div className="absolute inset-0 bg-ink/60" />
          <div className="container-luxe relative flex h-full flex-col items-center justify-center text-center">
            <Reveal>
              <p className="eyebrow mb-6 text-paper/60">{t.home.statementEyebrow}</p>
              <h2 className="mx-auto max-w-3xl font-display text-4xl font-light leading-tight md:text-6xl">{t.home.statementTitle}</h2>
              <p className="mx-auto mt-8 max-w-xl text-sm leading-relaxed text-paper/70 md:text-base">{t.home.statementText}</p>
            </Reveal>
          </div>
        </div>
      </section>

      {bestSellers.length > 0 && (
        <section className="container-luxe py-20 md:py-28">
          <Reveal><SectionTitle eyebrow={t.product.bestSeller} title={t.home.bestSellers} sub={t.home.bestSellersSub} /></Reveal>
          <Reveal delay={100}><ProductGrid products={bestSellers} locale={locale} t={t} /></Reveal>
        </section>
      )}

      <section className="border-t border-mist-200 py-20 md:py-28">
        <div className="container-luxe">
          <Reveal><SectionTitle eyebrow={t.reviews.eyebrow} title={t.reviews.title} sub={t.reviews.subtitle} /></Reveal>
          {reviews.count > 0 ? (
            <>
              <div className="mb-12 flex flex-col items-center gap-2">
                <Stars rating={reviews.average} size={18} />
                <p className="text-xs uppercase tracking-wide2 text-mist-500">{reviews.average.toFixed(1)} / 5 · {fmt(t.reviews.count, { n: reviews.count })}</p>
              </div>
              <div className="grid gap-6 md:grid-cols-3">
                {reviews.reviews.map((r, i) => (
                  <Reveal key={r.id} delay={i * 100}><ReviewCard review={r} locale={locale} /></Reveal>
                ))}
              </div>
            </>
          ) : (
            <p className="text-center font-display text-2xl font-light text-mist-500">{t.reviews.none}</p>
          )}
          <div className="mt-14 flex flex-wrap justify-center gap-4">
            <Link href="/reviews#write" className="btn">{t.reviews.formTitle}</Link>
            {reviews.count > 3 && <Link href="/reviews" className="btn-outline">{t.reviews.seeAll}</Link>}
          </div>
        </div>
      </section>
    </>
  );
}
