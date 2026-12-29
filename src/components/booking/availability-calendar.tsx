"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { addDays, dateRangesOverlap } from "@/lib/booking/dates";
import { formatNumber } from "@/lib/format";
import type { AppLocale } from "@/i18n/routing";
import type { UnavailableRange } from "@/lib/catalog/repository";

function shiftMonth(month: string, step: number) {
  const date = new Date(`${month}T00:00:00Z`);
  date.setUTCMonth(date.getUTCMonth() + step);
  return date.toISOString().slice(0, 10);
}

export function AvailabilityCalendar({
  today,
  through,
  locale,
  unavailable,
  checkIn,
  checkOut,
  onSelect,
}: {
  today: string;
  through: string;
  locale: AppLocale;
  unavailable: UnavailableRange[];
  checkIn: string;
  checkOut: string;
  onSelect: (date: string) => void;
}) {
  const t = useTranslations("HotelStay");
  const detail = useTranslations("Detail");
  const [month, setMonth] = useState(
    `${(checkIn && checkIn < through ? checkIn : today).slice(0, 7)}-01`,
  );
  const next = shiftMonth(month, 1);
  const weekday = new Date(`${month}T00:00:00Z`).getUTCDay();
  const anchor = addDays(month, -weekday);
  const days = Array.from({ length: 7 }, (_, index) => addDays(anchor, index));
  const dayFormat = new Intl.DateTimeFormat(locale, {
    weekday: "narrow",
    timeZone: "UTC",
  });
  const fullDateFormat = new Intl.DateTimeFormat(locale, {
    dateStyle: "long",
    calendar: "gregory",
    timeZone: "UTC",
  });
  const monthFormat = new Intl.DateTimeFormat(locale, {
    month: "long",
    year: "numeric",
    calendar: "gregory",
    timeZone: "UTC",
  });
  return (
    <section
      aria-label={detail("availability")}
      className="bg-background rounded-xl border p-3"
    >
      <div className="mb-3 flex items-center justify-between gap-1">
        <button
          aria-label={t("previousMonth")}
          className="min-h-11 min-w-11 rounded-md border disabled:opacity-40"
          disabled={month <= today}
          onClick={() => setMonth(shiftMonth(month, -1))}
          type="button"
        >
          ‹
        </button>
        <p aria-live="polite" className="text-center text-sm font-semibold">
          {monthFormat.format(new Date(`${month}T00:00:00Z`))}
        </p>
        <button
          aria-label={t("nextMonth")}
          className="min-h-11 min-w-11 rounded-md border disabled:opacity-40"
          disabled={next >= through}
          onClick={() => setMonth(next)}
          type="button"
        >
          ›
        </button>
      </div>
      <div className="grid grid-cols-7 gap-0.5 text-center">
        {days.map((day) => (
          <span key={day} className="text-muted-foreground truncate text-xs">
            {dayFormat.format(new Date(`${day}T00:00:00Z`))}
          </span>
        ))}
        {days.slice(0, weekday).map((day) => (
          <span key={day} />
        ))}
        {Array.from({ length: Number(addDays(next, -1).slice(-2)) }, (_, index) => {
          const date = addDays(month, index);
          const blocked = unavailable.some((range) =>
            dateRangesOverlap(date, addDays(date, 1), range.checkIn, range.checkOut),
          );
          const past = date < today;
          const selected = date === checkIn || date === checkOut;
          const between = date > checkIn && date < checkOut;
          const canCheckout =
            checkIn &&
            !checkOut &&
            date > checkIn &&
            !unavailable.some((range) =>
              dateRangesOverlap(checkIn, date, range.checkIn, range.checkOut),
            );
          return (
            <button
              key={date}
              aria-label={`${fullDateFormat.format(new Date(`${date}T00:00:00Z`))} · ${detail(past ? "past" : blocked ? "unavailable" : "available")}`}
              aria-pressed={selected}
              className={`hover:bg-surface-muted min-h-10 rounded-md text-xs tabular-nums disabled:opacity-50 ${selected ? "bg-primary text-primary-foreground hover:bg-primary-hover" : between ? "bg-primary/10 text-primary" : blocked ? "text-destructive line-through" : "text-foreground"}`}
              disabled={past || date >= through || (blocked && !canCheckout)}
              onClick={() => onSelect(date)}
              type="button"
            >
              {formatNumber(index + 1, locale)}
            </button>
          );
        })}
      </div>
      <p className="text-muted-foreground mt-2 text-xs">{t("calendarHint")}</p>
    </section>
  );
}
