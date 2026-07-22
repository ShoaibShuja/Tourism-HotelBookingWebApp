import Image from "next/image";
import Link from "next/link";
import type { AppLocale } from "@/i18n/routing";

export function Brand({
  locale,
  label,
  name,
  tagline,
  preload = false,
  showTagline = false,
}: {
  locale: AppLocale;
  label: string;
  name: string;
  tagline: string;
  preload?: boolean;
  showTagline?: boolean;
}) {
  return (
    <Link
      aria-label={label}
      className="group focus-visible:ring-primary inline-flex min-w-0 items-center gap-2.5 rounded-md focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
      href={`/${locale}`}
    >
      <Image
        alt=""
        className="size-10 shrink-0 object-contain transition-transform duration-200 group-hover:scale-[1.03]"
        height={48}
        preload={preload}
        src="/images/brand/khawas-mark.png"
        width={48}
      />
      <span className="min-w-0 leading-none">
        <span className="text-primary block truncate text-lg font-bold tracking-tight">
          {name}
        </span>
        {showTagline ? (
          <span className="text-muted-foreground mt-1 block text-[0.68rem] leading-tight font-medium tracking-wide">
            {tagline}
          </span>
        ) : null}
      </span>
    </Link>
  );
}
