"use client";
import { useActionState, useState } from "react";
import { Star } from "lucide-react";
import { submitReview } from "@/app/products/[slug]/actions";

export function ReviewForm({ productId, slug }: { productId: number; slug: string }) {
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [state, action, pending] = useActionState(submitReview, { ok: false, error: "" });
  if (state.ok) return <p className="text-leaf font-semibold">Thanks for your review, macha!</p>;
  if (!open) return <button onClick={() => setOpen(true)} className="btn btn-outline">Write a review</button>;
  return (
    <form action={action} className="bg-white border border-line rounded-2xl p-5 space-y-3 max-w-lg">
      <input type="hidden" name="productId" value={productId} />
      <input type="hidden" name="slug" value={slug} />
      <input type="hidden" name="rating" value={rating} />
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((n) => (
          <button type="button" key={n} onClick={() => setRating(n)} aria-label={`${n} stars`}>
            <Star className={`size-6 ${n <= rating ? "fill-marigold text-marigold" : "text-line"}`} />
          </button>
        ))}
      </div>
      <input name="name" required maxLength={40} placeholder="Your name" className="input" />
      <textarea name="body" required maxLength={600} rows={3} placeholder="How's the fit and print?" className="input" />
      {state.error && <p className="text-chilli text-sm">{state.error}</p>}
      <button disabled={pending} className="btn btn-primary">{pending ? "Posting…" : "Post review"}</button>
    </form>
  );
}
