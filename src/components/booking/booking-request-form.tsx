"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { createBookingRequest } from "@/app/actions/booking";
import { dateRangesOverlap } from "@/lib/booking/dates";
import {
  bookingRequestSchema,
  type BookingRequestFormInput,
  type BookingRequestInput,
} from "@/lib/booking/schema";
import type { UnavailableRange } from "@/lib/catalog/repository";

type Labels = {
  checkIn: string;
  checkOut: string;
  guests: string;
  guestName: string;
  email: string;
  phone: string;
  submit: string;
  pending: string;
  success: string;
  payAtProperty: string;
  invalid: string;
  unavailable: string;
  failed: string;
  past: string;
};

export function BookingRequestForm({
  hotelId,
  locale,
  maxGuests,
  today,
  unavailable,
  defaults,
  labels,
}: {
  hotelId: string;
  locale: "en" | "fa" | "ps";
  maxGuests: number;
  today: string;
  unavailable: UnavailableRange[];
  defaults: { name: string; email: string };
  labels: Labels;
}) {
  const [token] = useState(() =>
    typeof crypto === "undefined"
      ? "00000000-0000-4000-8000-000000000000"
      : crypto.randomUUID(),
  );
  const [message, setMessage] = useState<string>();
  const router = useRouter();
  const form = useForm<BookingRequestFormInput, unknown, BookingRequestInput>({
    resolver: zodResolver(bookingRequestSchema),
    defaultValues: {
      hotelId,
      guestCount: 1,
      guestName: defaults.name,
      contactEmail: defaults.email,
      contactPhone: "",
      requestToken: token,
    },
  });
  async function submit(values: BookingRequestInput) {
    setMessage(undefined);
    if (
      unavailable.some((range) =>
        dateRangesOverlap(values.checkIn, values.checkOut, range.checkIn, range.checkOut),
      )
    ) {
      setMessage(labels.unavailable);
      return;
    }
    const result = await createBookingRequest(values);
    if (result.status === "success") {
      router.push(`/${locale}/account/bookings/${result.bookingId}`);
      return;
    }
    setMessage(
      result.code === "unavailable"
        ? labels.unavailable
        : result.code === "past"
          ? labels.past
          : result.code === "invalid"
            ? labels.invalid
            : labels.failed,
    );
  }
  const error = (field: keyof BookingRequestFormInput) =>
    form.formState.errors[field]?.message ? labels.invalid : undefined;
  return (
    <form className="mt-4 grid gap-3" onSubmit={form.handleSubmit(submit)}>
      <input type="hidden" {...form.register("hotelId")} />
      <input type="hidden" {...form.register("requestToken")} />
      <label className="grid gap-1 text-sm font-medium">
        {labels.checkIn}
        <input
          className="bg-background min-h-11 rounded-md border px-3"
          min={today}
          type="date"
          {...form.register("checkIn")}
        />
        {error("checkIn") ? (
          <span className="text-destructive">{error("checkIn")}</span>
        ) : null}
      </label>
      <label className="grid gap-1 text-sm font-medium">
        {labels.checkOut}
        <input
          className="bg-background min-h-11 rounded-md border px-3"
          min={today}
          type="date"
          {...form.register("checkOut")}
        />
        {error("checkOut") ? (
          <span className="text-destructive">{error("checkOut")}</span>
        ) : null}
      </label>
      <label className="grid gap-1 text-sm font-medium">
        {labels.guests}
        <input
          className="bg-background min-h-11 rounded-md border px-3"
          max={maxGuests}
          min="1"
          type="number"
          {...form.register("guestCount")}
        />
      </label>
      <label className="grid gap-1 text-sm font-medium">
        {labels.guestName}
        <input
          className="bg-background min-h-11 rounded-md border px-3"
          {...form.register("guestName")}
        />
      </label>
      <label className="grid gap-1 text-sm font-medium">
        {labels.email}
        <input
          className="bg-background min-h-11 rounded-md border px-3"
          type="email"
          {...form.register("contactEmail")}
        />
      </label>
      <label className="grid gap-1 text-sm font-medium">
        {labels.phone}
        <input
          className="bg-background min-h-11 rounded-md border px-3"
          type="tel"
          {...form.register("contactPhone")}
        />
      </label>
      <button
        className="bg-primary text-primary-foreground min-h-11 rounded-md px-4 font-semibold disabled:opacity-60"
        disabled={form.formState.isSubmitting}
        type="submit"
      >
        {form.formState.isSubmitting ? labels.pending : labels.submit}
      </button>
      <p className="text-muted-foreground text-xs">{labels.payAtProperty}</p>
      {message ? (
        <p aria-live="polite" className="text-sm font-medium">
          {message}
        </p>
      ) : null}
    </form>
  );
}
