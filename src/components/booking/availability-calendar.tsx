import { addDays, dateRangesOverlap } from "@/lib/booking/dates";
import type { UnavailableRange } from "@/lib/catalog/repository";

type Labels = { available: string; unavailable: string; past: string; calendar: string };

export function AvailabilityCalendar({
  start,
  today = start,
  unavailable,
  labels,
}: {
  start: string;
  today?: string;
  unavailable: UnavailableRange[];
  labels: Labels;
}) {
  const days = Array.from({ length: 42 }, (_, index) => addDays(start, index));
  return (
    <section aria-label={labels.calendar}>
      <div className="text-muted-foreground mb-3 flex flex-wrap gap-3 text-xs">
        <span>
          <i className="bg-primary me-1 inline-block size-2 rounded-full" />
          {labels.available}
        </span>
        <span>
          <i className="bg-destructive me-1 inline-block size-2 rounded-full" />
          {labels.unavailable}
        </span>
        <span>
          <i className="me-1 inline-block size-2 rounded-full border" />
          {labels.past}
        </span>
      </div>
      <ol className="grid grid-cols-7 gap-1" role="list">
        {days.map((date) => {
          const blocked = unavailable.some((range) =>
            dateRangesOverlap(date, addDays(date, 1), range.checkIn, range.checkOut),
          );
          const past = date < today;
          return (
            <li
              className={`rounded border px-1 py-2 text-center text-xs ${blocked ? "border-destructive/40 bg-destructive/10 text-destructive" : past ? "bg-surface-muted text-muted-foreground" : "border-primary/30 bg-surface text-primary"}`}
              key={date}
            >
              <time dateTime={date}>{date.slice(-2)}</time>
              <span className="sr-only">
                {" "}
                {blocked ? labels.unavailable : past ? labels.past : labels.available}
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
