import type { Metadata } from "next";
import { ReviewCard } from "@/components/reviews/ReviewCard";
import { ReviewForm } from "@/components/reviews/ReviewForm";
import { Stars } from "@/components/ui/Stars";
import { getApprovedReviews } from "@/lib/data";
import { fmt } from "@/lib/i18n/dictionaries";
import { getI18n } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.reviews.title, description: t.reviews.subtitle, alternates: { canonical: "/reviews" } };
}

export default async function ReviewsPage() {
  const { t, locale } = await getI18n();
  const { reviews, count, average } = await getApprovedReviews({ limit: 60 });
  return (
    <div className="container-luxe py-16 md:py-24">
      <header className="mb-16 text-center">
        <p className="eyebrow mb-4">{t.reviews.eyebrow}</p>
        <h1 className="font-display text-4xl font-light md:text-6xl">{t.reviews.title}</h1>
        <p className="mx-auto mt-5 max-w-lg text-sm text-mist-500">{t.reviews.subtitle}</p>
        {count > 0 && (
          <div className="mt-8 flex flex-col items-center gap-2">
            <Stars rating={average} size={20} />
            <p className="text-xs uppercase tracking-wide2 text-mist-500">{t.reviews.average} {average.toFixed(1)} / 5 · {fmt(t.reviews.count, { n: count })}</p>
          </div>
        )}
      </header>
      <div className="grid gap-16 lg:grid-cols-12">
        <div className="lg:col-span-7">
          {reviews.length ? (
            <div className="grid gap-6 sm:grid-cols-2">{reviews.map((r) => <ReviewCard key={r.id} review={r} locale={locale} />)}</div>
          ) : (
            <p className="border border-dashed border-mist-300 p-12 text-center font-display text-2xl font-light text-mist-500">{t.reviews.none}</p>
          )}
        </div>
        <aside id="write" className="scroll-mt-32 lg:col-span-5">
          <div className="border border-mist-200 p-6 md:p-10 lg:sticky lg:top-32">
            <h2 className="mb-8 font-display text-3xl font-light">{t.reviews.formTitle}</h2>
            <ReviewForm />
          </div>
        </aside>
      </div>
    </div>
  );
}
