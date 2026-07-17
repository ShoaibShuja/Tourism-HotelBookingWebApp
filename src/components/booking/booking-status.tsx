import type { BookingStatus } from "@/lib/supabase/database.types";

type Labels = Record<BookingStatus, string>;

const statusClasses: Record<BookingStatus, string> = {
  pending: "border-amber-700/30 bg-amber-50 text-amber-900",
  confirmed: "border-primary/30 bg-primary/10 text-primary",
  rejected: "border-destructive/30 bg-destructive/10 text-destructive",
  completed: "border-slate-500/30 bg-slate-100 text-slate-800",
};

export function BookingStatusBadge({
  status,
  labels,
}: {
  status: BookingStatus;
  labels: Labels;
}) {
  return (
    <span
      className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${statusClasses[status]}`}
    >
      {labels[status]}
    </span>
  );
}
