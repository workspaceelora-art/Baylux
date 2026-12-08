import { StarIcon } from "./Icons";

export function Stars({ rating, size = 14, className = "" }: { rating: number; size?: number; className?: string }) {
  const r = Math.round(rating);
  return (
    <span className={`inline-flex gap-0.5 text-ink ${className}`} aria-label={`${rating.toFixed(1)} / 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <StarIcon key={i} filled={i <= r} size={size} />
      ))}
    </span>
  );
}
