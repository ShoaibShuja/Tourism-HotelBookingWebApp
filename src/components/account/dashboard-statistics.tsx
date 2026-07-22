import type { LucideIcon } from "lucide-react";
import type { AppLocale } from "@/i18n/routing";
import { formatNumber } from "@/lib/format";

const toneClasses = {
  primary: "border-primary/25 bg-primary/5 text-primary",
  featured: "border-featured/35 bg-featured-soft text-featured-foreground",
  secondary: "border-secondary/30 bg-secondary-soft text-secondary-foreground",
  cultural: "border-cultural/30 bg-cultural-soft text-cultural-foreground",
} as const;

export function DashboardStatistics({
  locale,
  items,
}: {
  locale: AppLocale;
  items: Array<{
    label: string;
    value: number;
    icon: LucideIcon;
    tone: keyof typeof toneClasses;
  }>;
}) {
  return (
    <dl className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {items.map(({ label, value, icon: Icon, tone }) => (
        <div className={`rounded-xl border p-4 ${toneClasses[tone]}`} key={label}>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-foreground text-sm font-medium">{label}</dt>
            <Icon aria-hidden="true" className="size-5" />
          </div>
          <dd className="text-foreground mt-3 text-3xl font-semibold tabular-nums">
            {formatNumber(value, locale)}
          </dd>
        </div>
      ))}
    </dl>
  );
}
