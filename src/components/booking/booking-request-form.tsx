"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { CalendarDays, ShieldCheck } from "lucide-react";
import { createBookingRequest } from "@/app/actions/booking";
import { AvailabilityCalendar } from "@/components/booking/availability-calendar";
import { addDays, dateRangesOverlap, isDateOnly } from "@/lib/booking/dates";
import { bookingRequestSchema, staySelectionSchema } from "@/lib/booking/schema";
import { formatAfn } from "@/lib/format";
import type { AppLocale } from "@/i18n/routing";
import type { UnavailableRange } from "@/lib/catalog/repository";

type Stay = { checkIn: string; checkOut: string; guestCount: number };
type Contact = { guestName: string; contactEmail: string; contactPhone: string };

export function BookingRequestForm({
  hotelId,
  pathname,
  locale,
  maxGuests,
  price,
  today,
  through,
  unavailable,
  initial,
  contact,
}: {
  hotelId: string;
  pathname: string;
  locale: AppLocale;
  maxGuests: number;
  price: number;
  today: string;
  through: string;
  unavailable: UnavailableRange[] | null;
  initial: Stay;
  contact: Contact | null;
}) {
  const t = useTranslations("HotelStay");
  const detail = useTranslations("Detail");
  const common = useTranslations("Common");
  const router = useRouter();
  const [stay, setStay] = useState(initial);
  const [message, setMessage] = useState<string>();
  const [submitted, setSubmitted] = useState(false);
  const token = useRef<string | undefined>(undefined);
  const form = useForm<Contact>({ defaultValues: contact ?? undefined });
  const { checkIn, checkOut, guestCount } = stay;
  const blocked = unavailable?.some((range) =>
    dateRangesOverlap(checkIn, checkOut, range.checkIn, range.checkOut),
  );
  const nights =
    isDateOnly(checkIn) && isDateOnly(checkOut) && checkIn < checkOut
      ? (Date.parse(checkOut) - Date.parse(checkIn)) / 86_400_000
      : 0;

  function update(patch: Partial<Stay>) {
    setStay((current) => ({ ...current, ...patch }));
    setMessage(undefined);
  }

  function signInHref() {
    const intent = new URLSearchParams({
      checkIn,
      checkOut,
      guestCount: String(guestCount),
    });
    return `/${locale}/auth/sign-in?${new URLSearchParams({ next: `${pathname}?${intent}#stay` })}`;
  }

  async function submit(values: Contact) {
    setMessage(undefined);
    const selection = staySelectionSchema.safeParse(stay);
    if (!selection.success || guestCount > maxGuests) {
      setMessage(detail("invalidRequest"));
      return;
    }
    if (checkIn < today) {
      setMessage(detail("past"));
      return;
    }
    if (blocked) {
      setMessage(detail("datesUnavailable"));
      return;
    }
    if (!contact) {
      router.push(signInHref());
      return;
    }
    const parsed = bookingRequestSchema.safeParse({
      ...stay,
      ...values,
      hotelId,
      requestToken: (token.current ??= crypto.randomUUID()),
    });
    if (!parsed.success) {
      setMessage(detail("invalidRequest"));
      return;
    }
    try {
      const result = await createBookingRequest(parsed.data);
      if (result.status === "success") {
        setSubmitted(true);
        router.push(`/${locale}/account/bookings/${result.bookingId}`);
        return;
      }
      token.current = undefined;
      if (result.code === "unauthorized") {
        router.push(signInHref());
        return;
      }
      setMessage(
        detail(
          result.code === "unavailable"
            ? "datesUnavailable"
            : result.code === "past"
              ? "past"
              : result.code === "invalid"
                ? "invalidRequest"
                : "requestFailed",
        ),
      );
    } catch {
      setMessage(detail("requestFailed"));
    }
  }

  const field = "bg-background min-h-11 w-full min-w-0 rounded-md border px-2 text-sm";
  return (
    <section id="stay" className="bg-surface scroll-mt-24 rounded-2xl border p-4 sm:p-5">
      <div className="text-primary flex items-center gap-2">
        <CalendarDays aria-hidden="true" className="size-5" />
        <h2 className="text-xl font-semibold">{t("planStay")}</h2>
      </div>
      <p className="mt-3 text-2xl font-semibold">
        {formatAfn(price, locale)}{" "}
        <span className="text-muted-foreground text-sm font-normal">
          {common("perNight")}
        </span>
      </p>
      <p className="text-muted-foreground mt-2 mb-4 text-sm">{t("requestTerms")}</p>
      {unavailable ? (
        <AvailabilityCalendar
          today={today}
          through={through}
          locale={locale}
          unavailable={unavailable}
          checkIn={checkIn}
          checkOut={checkOut}
          onSelect={(date) =>
            update(
              checkIn && !checkOut && date > checkIn
                ? { checkOut: date }
                : { checkIn: date, checkOut: "" },
            )
          }
        />
      ) : (
        <p className="text-muted-foreground text-sm" role="status">
          {t("calendarUnavailable")}
        </p>
      )}
      <form
        className="mt-4 grid gap-3"
        onSubmit={(event) => void form.handleSubmit(submit)(event)}
      >
        <div className="grid grid-cols-2 gap-2">
          <label className="grid min-w-0 gap-1 text-sm font-medium">
            {detail("checkIn")}
            <input
              className={field}
              min={today}
              required
              type="date"
              value={checkIn}
              onChange={(event) =>
                update({
                  checkIn: event.target.value,
                  checkOut: checkOut > event.target.value ? checkOut : "",
                })
              }
            />
          </label>
          <label className="grid min-w-0 gap-1 text-sm font-medium">
            {detail("checkOut")}
            <input
              className={field}
              min={isDateOnly(checkIn) ? addDays(checkIn, 1) : addDays(today, 1)}
              required
              type="date"
              value={checkOut}
              onChange={(event) => update({ checkOut: event.target.value })}
            />
          </label>
        </div>
        <label className="grid gap-1 text-sm font-medium">
          {detail("guests")}
          <input
            className={field}
            max={maxGuests}
            min={1}
            required
            type="number"
            value={guestCount || ""}
            onChange={(event) => update({ guestCount: Number(event.target.value) })}
          />
        </label>
        {nights ? (
          <div
            className="flex flex-wrap justify-between gap-1 border-y py-3 text-sm"
            aria-live="polite"
          >
            <span>{t("stayEstimate", { count: nights })}</span>
            <strong>{formatAfn(price * nights, locale)}</strong>
          </div>
        ) : null}
        {contact ? (
          <>
            <label className="grid gap-1 text-sm font-medium">
              {detail("guestName")}
              <input
                className={field}
                autoComplete="name"
                required
                maxLength={120}
                {...form.register("guestName")}
              />
            </label>
            <label className="grid gap-1 text-sm font-medium">
              {detail("contactEmail")}
              <input
                className={field}
                autoComplete="email"
                required
                maxLength={254}
                type="email"
                {...form.register("contactEmail")}
              />
            </label>
            <label className="grid gap-1 text-sm font-medium">
              {detail("contactPhone")}
              <input
                className={field}
                autoComplete="tel"
                maxLength={32}
                type="tel"
                {...form.register("contactPhone")}
              />
            </label>
          </>
        ) : null}
        <button
          className="bg-primary text-primary-foreground hover:bg-primary-hover min-h-11 rounded-md px-4 font-semibold disabled:opacity-60"
          disabled={
            form.formState.isSubmitting || submitted || Boolean(nights && blocked)
          }
          type="submit"
        >
          {submitted
            ? detail("requestSuccess")
            : form.formState.isSubmitting
              ? detail("submitting")
              : contact
                ? detail("request")
                : t("signInToRequest")}
        </button>
        {message || (nights && blocked) ? (
          <p className="text-destructive text-sm" role="alert">
            {message ?? detail("datesUnavailable")}
          </p>
        ) : null}
        <p className="text-muted-foreground flex items-start gap-2 text-xs">
          <ShieldCheck aria-hidden="true" className="size-4 shrink-0" />
          {detail("payAtProperty")}
        </p>
      </form>
    </section>
  );
}
