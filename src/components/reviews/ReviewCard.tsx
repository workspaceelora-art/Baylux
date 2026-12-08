import { formatDate } from "@/lib/format";
import type { Locale, Review } from "@/lib/types";
import { Stars } from "../ui/Stars";

export function ReviewCard({ review, locale }: { review: Review; locale: Locale }) {
  return (
    <figure className="flex h-full flex-col border border-mist-200 p-8">
      <Stars rating={review.rating} />
      <blockquote className="mt-5 flex-1 font-display text-xl font-light leading-relaxed" dir="auto">“{review.comment}”</blockquote>
      <figcaption className="mt-6 flex items-center justify-between text-[11px] uppercase tracking-wide2">
        <span dir="auto">{review.name}</span>
        <span className="text-mist-400">{formatDate(review.created_at, locale)}</span>
      </figcaption>
    </figure>
  );
}
