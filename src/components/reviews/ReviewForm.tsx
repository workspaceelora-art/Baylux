"use client";
import { useState, useTransition } from "react";
import { submitReview } from "@/app/actions";
import { useI18n } from "@/lib/i18n/client";
import { StarIcon } from "../ui/Icons";

export function ReviewForm({ productId }: { productId?: string }) {
  const { t } = useI18n();
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "done" | "error">("idle");
  const [pending, start] = useTransition();

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const name = String(fd.get("name") ?? "").trim();
    const comment = String(fd.get("comment") ?? "").trim();
    const errs: Record<string, string> = {};
    if (name.length < 2) errs.name = t.reviews.errName;
    if (rating < 1) errs.rating = t.reviews.errRating;
    if (comment.length < 5) errs.comment = t.reviews.errComment;
    setErrors(errs);
    if (Object.keys(errs).length) return;
    start(async () => {
      const res = await submitReview({ name, comment, rating, product_id: productId ?? null, website: String(fd.get("website") ?? "") });
      if (res.ok) {
        setStatus("done");
        form.reset();
        setRating(0);
      } else if (res.error === "validation" && res.fields) {
        setErrors({
          ...(res.fields.name ? { name: t.reviews.errName } : {}),
          ...(res.fields.rating ? { rating: t.reviews.errRating } : {}),
          ...(res.fields.comment ? { comment: t.reviews.errComment } : {}),
        });
      } else setStatus("error");
    });
  };

  if (status === "done") {
    return <div className="border border-ink p-8 text-center font-display text-xl font-light" role="status">{t.reviews.thanks}</div>;
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      <div>
        <label className="label" htmlFor="rv-name">{t.reviews.name}</label>
        <input id="rv-name" name="name" className="input" maxLength={80} autoComplete="name" aria-invalid={!!errors.name} />
        {errors.name && <p className="field-error">{errors.name}</p>}
      </div>
      <div>
        <span className="label">{t.reviews.rating}</span>
        <div className="flex gap-1" role="radiogroup" aria-label={t.reviews.rating} onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} type="button" role="radio" aria-checked={rating === n} aria-label={`${n}/5`}
              onClick={() => setRating(n)} onMouseEnter={() => setHover(n)} className="p-1 transition-transform hover:scale-110">
              <StarIcon size={28} filled={(hover || rating) >= n} />
            </button>
          ))}
        </div>
        {errors.rating && <p className="field-error">{errors.rating}</p>}
      </div>
      <div>
        <label className="label" htmlFor="rv-comment">{t.reviews.comment}</label>
        <textarea id="rv-comment" name="comment" rows={5} maxLength={2000} className="input resize-none" aria-invalid={!!errors.comment} />
        {errors.comment && <p className="field-error">{errors.comment}</p>}
      </div>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      {status === "error" && <p className="field-error">{t.checkout.errGeneric}</p>}
      <button className="btn w-full sm:w-auto" disabled={pending}>{pending ? t.reviews.submitting : t.reviews.submit}</button>
    </form>
  );
}
