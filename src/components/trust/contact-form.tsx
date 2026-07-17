"use client";

import { useState } from "react";
import { createInquiry } from "@/app/actions/trust";

export function ContactForm({
  labels,
}: {
  labels: Record<
    "name" | "email" | "message" | "send" | "success" | "failed" | "rateLimited",
    string
  >;
}) {
  const [message, setMessage] = useState<string>();
  const [pending, setPending] = useState(false);
  async function submit(formData: FormData) {
    setPending(true);
    setMessage(undefined);
    const result = await createInquiry(Object.fromEntries(formData));
    setPending(false);
    setMessage(
      result.ok
        ? labels.success
        : result.code === "rate_limited"
          ? labels.rateLimited
          : labels.failed,
    );
    if (result.ok)
      (document.getElementById("contact-form") as HTMLFormElement | null)?.reset();
  }
  return (
    <form action={submit} className="grid gap-4" id="contact-form">
      <label className="grid gap-1 text-sm font-medium">
        {labels.name}
        <input
          className="bg-background min-h-11 rounded-md border px-3"
          name="name"
          required
        />
      </label>
      <label className="grid gap-1 text-sm font-medium">
        {labels.email}
        <input
          className="bg-background min-h-11 rounded-md border px-3"
          name="email"
          required
          type="email"
        />
      </label>
      <label className="grid gap-1 text-sm font-medium">
        {labels.message}
        <textarea
          className="bg-background min-h-32 rounded-md border px-3 py-2"
          name="message"
          required
        />
      </label>
      <label className="sr-only" aria-hidden="true">
        Website
        <input autoComplete="off" name="website" tabIndex={-1} />
      </label>
      <button
        className="bg-primary text-primary-foreground min-h-11 rounded-md px-4 font-semibold disabled:opacity-60"
        disabled={pending}
        type="submit"
      >
        {labels.send}
      </button>
      {message ? (
        <p aria-live="polite" className="text-sm">
          {message}
        </p>
      ) : null}
    </form>
  );
}
