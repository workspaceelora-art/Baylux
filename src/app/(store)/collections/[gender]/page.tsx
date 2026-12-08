import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductGrid } from "@/components/product/ProductCard";
import { SortSelect } from "@/components/product/SortSelect";
import { getCategories, getProducts } from "@/lib/data";
import { tr } from "@/lib/format";
import { fmt } from "@/lib/i18n/dictionaries";
import { getI18n } from "@/lib/i18n/server";
import type { Gender } from "@/lib/types";

type Params = { gender: string };
type Search = { category?: string; sort?: string };
const GENDERS = ["men", "women", "all"] as const;

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { gender } = await params;
  const { t } = await getI18n();
  const title = gender === "men" ? t.collection.men : gender === "women" ? t.collection.women : t.collection.all;
  const description = gender === "men" ? t.collection.menIntro : gender === "women" ? t.collection.womenIntro : t.collection.allIntro;
  return { title, description, alternates: { canonical: `/collections/${gender}` } };
}

export default async function CollectionPage({ params, searchParams }: { params: Promise<Params>; searchParams: Promise<Search> }) {
  const { gender } = await params;
  const { category, sort: sortParam } = await searchParams;
  if (!GENDERS.includes(gender as (typeof GENDERS)[number])) notFound();
  const { t, locale } = await getI18n();
  const g = gender === "all" ? undefined : (gender as Gender);
  const sort = sortParam === "price_asc" || sortParam === "price_desc" ? sortParam : "newest";

  const [categories, products] = await Promise.all([
    g ? getCategories(g) : Promise.resolve([]),
    getProducts({ gender: g, categorySlug: g ? category : undefined, sort }),
  ]);

  const title = g === "men" ? t.collection.men : g === "women" ? t.collection.women : t.collection.all;
  const intro = g === "men" ? t.collection.menIntro : g === "women" ? t.collection.womenIntro : t.collection.allIntro;
  const href = (cat?: string) => {
    const sp = new URLSearchParams();
    if (cat) sp.set("category", cat);
    if (sort !== "newest") sp.set("sort", sort);
    const q = sp.toString();
    return `/collections/${gender}${q ? `?${q}` : ""}`;
  };

  return (
    <div className="container-luxe py-14 md:py-20">
      <header className="mb-12 text-center md:mb-16">
        <p className="eyebrow mb-4">BAYLUX — WATCHES</p>
        <h1 className="font-display text-4xl font-light md:text-6xl">{title}</h1>
        <p className="mx-auto mt-4 max-w-md text-sm text-mist-500">{intro}</p>
      </header>

      <div className="mb-10 flex flex-col gap-6 border-y border-mist-200 py-4 md:flex-row md:items-center md:justify-between">
        <nav className="-mx-5 flex gap-2 overflow-x-auto px-5 md:mx-0 md:flex-wrap md:px-0" aria-label="Categories">
          {g ? (
            <>
              <Link href={href()} className={`shrink-0 border px-4 py-2 text-[11px] uppercase tracking-wide2 transition-colors ${!category ? "border-ink bg-ink text-paper" : "border-mist-300 hover:border-ink"}`}>{t.collection.allCategories}</Link>
              {categories.map((c) => (
                <Link key={c.id} href={href(c.slug)} className={`shrink-0 border px-4 py-2 text-[11px] uppercase tracking-wide2 transition-colors ${category === c.slug ? "border-ink bg-ink text-paper" : "border-mist-300 hover:border-ink"}`}>
                  {tr(c.name, locale)}
                </Link>
              ))}
            </>
          ) : (
            <>
              <Link href="/collections/men" className="shrink-0 border border-mist-300 px-4 py-2 text-[11px] uppercase tracking-wide2 hover:border-ink">{t.nav.men}</Link>
              <Link href="/collections/women" className="shrink-0 border border-mist-300 px-4 py-2 text-[11px] uppercase tracking-wide2 hover:border-ink">{t.nav.women}</Link>
            </>
          )}
        </nav>
        <div className="flex items-center justify-between gap-6 md:justify-end">
          <span className="text-[11px] uppercase tracking-wide2 text-mist-500">{fmt(t.collection.count, { n: products.length })}</span>
          <SortSelect value={sort} category={g ? category : undefined} labels={{ sortBy: t.collection.sortBy, newest: t.collection.newest, priceAsc: t.collection.priceAsc, priceDesc: t.collection.priceDesc }} />
        </div>
      </div>

      {products.length ? (
        <ProductGrid products={products} locale={locale} t={t} priorityCount={4} />
      ) : (
        <p className="py-24 text-center font-display text-2xl font-light text-mist-500">{t.collection.empty}</p>
      )}
    </div>
  );
}
