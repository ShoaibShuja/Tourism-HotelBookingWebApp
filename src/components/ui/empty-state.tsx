import { SearchX } from "lucide-react";

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <section className="bg-surface-muted grid place-items-center rounded-lg border border-dashed px-6 py-14 text-center">
      <SearchX aria-hidden="true" className="text-primary mb-3 size-7" />
      <h2 className="text-xl font-semibold">{title}</h2>
      <p className="text-muted-foreground mt-2 max-w-md">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </section>
  );
}
