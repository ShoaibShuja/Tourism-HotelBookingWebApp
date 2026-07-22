import Image from "next/image";
import Link from "next/link";
import { SearchX } from "lucide-react";

export function EmptyState({
  title,
  description,
  action,
  illustration = false,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
  illustration?: boolean;
}) {
  return (
    <section className="bg-surface-muted grid place-items-center rounded-xl border border-dashed px-6 py-12 text-center">
      {illustration ? (
        <Image
          alt=""
          className="mb-4 h-auto w-36"
          height={91}
          src="/images/illustrations/empty-journey.svg"
          width={144}
        />
      ) : (
        <SearchX aria-hidden="true" className="text-primary mb-3 size-7" />
      )}
      <h2 className="text-xl font-semibold">{title}</h2>
      <p className="text-muted-foreground mt-2 max-w-md">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </section>
  );
}

export function EmptyStateLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      className="bg-primary text-primary-foreground hover:bg-primary-hover inline-flex min-h-11 items-center rounded-md px-4 font-semibold transition-colors"
      href={href}
    >
      {label}
    </Link>
  );
}
