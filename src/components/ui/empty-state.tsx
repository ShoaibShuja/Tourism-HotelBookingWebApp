import { SearchX } from "lucide-react";

export function EmptyState({ title, description, action }: { title: string; description: string; action?: React.ReactNode }) {
  return <section className="grid place-items-center rounded-lg border border-dashed bg-surface-muted px-6 py-14 text-center"><SearchX aria-hidden="true" className="mb-3 size-7 text-primary" /><h2 className="text-xl font-semibold">{title}</h2><p className="mt-2 max-w-md text-muted-foreground">{description}</p>{action && <div className="mt-5">{action}</div>}</section>;
}
