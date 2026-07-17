"use client";
import { useState } from "react";
import { createReview } from "@/app/actions/trust";
export function ReviewForm({
  bookingId,
  locale,
  labels,
}: {
  bookingId: string;
  locale: string;
  labels: {
    title: string;
    rating: string;
    body: string;
    submit: string;
    success: string;
    failed: string;
  };
}) {
  const [message, setMessage] = useState<string>();
  async function submit(formData: FormData) {
    const result = await createReview(
      {
        bookingId,
        rating: formData.get("rating"),
        title: formData.get("title"),
        body: formData.get("body"),
      },
      locale,
    );
    setMessage(result.ok ? labels.success : labels.failed);
  }
  return (
    <form action={submit} className="bg-surface mt-6 grid gap-3 rounded-lg border p-5">
      <h2 className="text-xl font-semibold">{labels.title}</h2>
      <label className="grid gap-1 text-sm">
        {labels.rating}
        <select
          className="min-h-11 rounded-md border px-3"
          defaultValue="5"
          name="rating"
        >
          {[5, 4, 3, 2, 1].map((rating) => (
            <option key={rating} value={rating}>
              {rating}
            </option>
          ))}
        </select>
      </label>
      <label className="grid gap-1 text-sm">
        {labels.title}
        <input className="min-h-11 rounded-md border px-3" maxLength={180} name="title" />
      </label>
      <label className="grid gap-1 text-sm">
        {labels.body}
        <textarea
          className="min-h-24 rounded-md border px-3 py-2"
          maxLength={3000}
          name="body"
          required
        />
      </label>
      <button
        className="bg-primary text-primary-foreground min-h-11 rounded-md px-4 font-semibold"
        type="submit"
      >
        {labels.submit}
      </button>
      {message ? <p aria-live="polite">{message}</p> : null}
    </form>
  );
}
