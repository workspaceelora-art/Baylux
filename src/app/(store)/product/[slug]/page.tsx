import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Gallery } from "@/components/product/Gallery";
import { ProductGrid } from "@/components/product/ProductCard";
import { PurchasePanel } from "@/components/product/PurchasePanel";
import { ReviewCard } from "@/components/reviews/ReviewCard";
import { ReviewForm } from "@/components/reviews/ReviewForm";
import { Stars } from "@/components/ui/Stars";
import { SITE_URL, isSupabaseConfigured } from "@/lib/config";
import { getApprovedReviews, getProductBySlug, getProducts } from "@/lib/data";
import { tr } from "@/lib/format";
import { fmt } from "@/lib/i18n/dictionaries";
import { getI18n } from "@/lib/i18n/server";

type Params = { slug: string };

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const [product, { locale }] = await Promise.all([getProductBySlug(slug), getI18n()]);
  if (!product) return {};
  const name = tr(product.name, locale);
  const description = tr(product.description, locale).slice(0, 160);
  const image = product.images[0] && !product.images[0].endsWith(".svg") ? product.images[0] : "/og.png";
  return {
    title: name,
    description,
    alternates: { canonical: `/product/${product.slug}` },
    openGraph: { title: `${name} — BAYLUX Watches`, description, images: [image] },
  };
}

export default async function ProductPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();
  const { t, locale } = await getI18n();
  const [related, reviews] = await Promise.all([
    getProducts({ gender: product.gender, excludeId: product.id, limit: 4 }),
    getApprovedReviews({ productId: product.id, limit: 6 }),
  ]);
  const name = tr(product.name, locale);
  const details = tr(product.details, locale).split("\n").map((l) => l.trim()).filter(Boolean);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name,
    description: tr(product.description, locale),
    sku: product.slug,
    brand: { "@type": "Brand", name: "BAYLUX" },
    image: product.images.map((i) => (i.startsWith("http") ? i : `${SITE_URL}${i}`)),
    offers: {
      "@type": "Offer",
      url: `${SITE_URL}/product/${product.slug}`,
      priceCurrency: "MAD",
      price: product.price,
      availability: product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    },
    ...(reviews.count > 0 ? { aggregateRating: { "@type": "AggregateRating", ratingValue: reviews.average.toFixed(1), reviewCount: reviews.count } } : {}),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <div className="container-luxe py-8 md:py-14">
        <nav className="mb-8 text-[10px] uppercase tracking-wide2 text-mist-500" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-ink">{t.nav.home}</Link>
          <span className="mx-2">/</span>
          <Link href={`/collections/${product.gender}`} className="hover:text-ink">{product.gender === "men" ? t.nav.men : t.nav.women}</Link>
          {product.category && (<><span className="mx-2">/</span><Link href={`/collections/${product.gender}?category=${product.category.slug}`} className="hover:text-ink">{tr(product.category.name, locale)}</Link></>)}
        </nav>

        <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7"><Gallery images={product.images} alt={name} /></div>
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-32">
              <p className="eyebrow mb-3">{product.category ? tr(product.category.name, locale) : "BAYLUX"}</p>
              <h1 className="font-display text-4xl font-light leading-tight md:text-5xl">{name}</h1>
              {reviews.count > 0 && (
                <a href="#reviews" className="mt-3 inline-flex items-center gap-2 text-xs text-mist-500">
                  <Stars rating={reviews.average} size={13} /> {fmt(t.reviews.count, { n: reviews.count })}
                </a>
              )}
              <p className="mt-6 text-[15px] leading-relaxed text-mist-600">{tr(product.description, locale)}</p>
              <div className="mt-8 border-t border-mist-200 pt-8"><PurchasePanel product={product} /></div>

              <div className="mt-10 divide-y divide-mist-200 border-y border-mist-200">
                {details.length > 0 && (
                  <details className="group py-5" open>
                    <summary className="flex cursor-pointer list-none items-center justify-between text-[11px] uppercase tracking-wide2">
                      {t.product.details}<span className="text-lg transition-transform group-open:rotate-45">+</span>
                    </summary>
                    <ul className="mt-4 space-y-2 text-sm text-mist-600">
                      {details.map((d) => (<li key={d} className="flex gap-3"><span className="mt-2 h-px w-3 shrink-0 bg-mist-400" />{d}</li>))}
                    </ul>
                  </details>
                )}
                <details className="group py-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between text-[11px] uppercase tracking-wide2">
                    {t.product.delivery}<span className="text-lg transition-transform group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-4 text-sm leading-relaxed text-mist-600">{t.product.deliveryText}</p>
                </details>
              </div>
            </div>
          </div>
        </div>

        <section id="reviews" className="mt-24 scroll-mt-32 border-t border-mist-200 pt-16">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <h2 className="mb-8 font-display text-3xl font-light">{t.product.reviews}</h2>
              {reviews.reviews.length ? (
                <div className="grid gap-5 sm:grid-cols-2">{reviews.reviews.map((r) => <ReviewCard key={r.id} review={r} locale={locale} />)}</div>
              ) : (
                <p className="text-sm text-mist-500">{t.product.noReviews}</p>
              )}
            </div>
            <div className="lg:col-span-5">
              <h3 className="mb-6 text-[11px] uppercase tracking-luxe">{t.reviews.formTitle}</h3>
              <ReviewForm productId={isSupabaseConfigured ? product.id : undefined} />
            </div>
          </div>
        </section>

        {related.length > 0 && (
          <section className="mt-24 border-t border-mist-200 pt-16">
            <h2 className="mb-12 text-center font-display text-3xl font-light md:text-4xl">{t.product.related}</h2>
            <ProductGrid products={related} locale={locale} t={t} />
          </section>
        )}
      </div>
    </>
  );
}
