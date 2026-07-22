import { BadgeCheck, CheckCircle2, Clock3, XCircle } from "lucide-react";
import type { BookingStatus } from "@/lib/supabase/database.types";

type Labels = Record<BookingStatus, string>;

const statusClasses: Record<BookingStatus, string> = {
  pending:
    "border-status-pending-border bg-status-pending-background text-status-pending-foreground",
  confirmed:
    "border-status-confirmed-border bg-status-confirmed-background text-status-confirmed-foreground",
  rejected:
    "border-status-rejected-border bg-status-rejected-background text-status-rejected-foreground",
  completed:
    "border-status-completed-border bg-status-completed-background text-status-completed-foreground",
};

const statusIcons = {
  pending: Clock3,
  confirmed: CheckCircle2,
  rejected: XCircle,
  completed: BadgeCheck,
} satisfies Record<BookingStatus, typeof Clock3>;

export function BookingStatusBadge({
  status,
  labels,
}: {
  status: BookingStatus;
  labels: Labels;
}) {
  const Icon = statusIcons[status];

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold ${statusClasses[status]}`}
    >
      <Icon aria-hidden="true" className="size-3.5" />
      {labels[status]}
    </span>
  );
}
