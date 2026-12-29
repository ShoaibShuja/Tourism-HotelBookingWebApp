"use client";

import Link from "next/link";
import { Menu, X, ChevronDown } from "lucide-react";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Brand } from "@/components/layout/brand";
import { NavigationAuthAction } from "@/components/layout/navigation-auth-action";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import type { AppLocale } from "@/i18n/routing";

const localeNames: Record<AppLocale, string> = { en: "English", fa: "دری", ps: "پښتو" };

export function SiteNavigation({
  authenticated,
  administrator,
  locale,
  labels,
}: {
  authenticated: boolean;
  administrator: boolean;
  locale: AppLocale;
  labels: Record<string, string>;
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const routeForLocale = (nextLocale: AppLocale) =>
    pathname.replace(/^\/(en|fa|ps)(?=\/|$)/, `/${nextLocale}`);
  const links = [
    ["hotels", labels.hotels],
    ["attractions", labels.attractions],
    ["contact", labels.contact],
    ...(authenticated ? [["account", labels.account] as const] : []),
    ...(authenticated && administrator ? [["admin", labels.admin] as const] : []),
  ] as const;
  const themeLabels = {
    dark: labels.useDarkTheme,
    light: labels.useLightTheme,
    toggle: labels.themeToggle,
  };
  return (
    <header className="bg-background sticky top-0 z-30 border-b">
      <nav
        aria-label={labels.label}
        className="shell flex min-h-16 items-center justify-between gap-3"
      >
        <Brand
          label={labels.brand}
          locale={locale}
          name={labels.brandShort}
          preload
          showTagline
          tagline={labels.brandTagline}
        />
        <div className="hidden items-center gap-1 md:flex">
          {links.map(([segment, label]) => (
            <Link
              className={`hover:bg-surface-muted rounded-md px-3 py-2 text-sm font-medium ${pathname.includes(`/${segment}`) ? "text-primary" : ""}`}
              href={`/${locale}/${segment}`}
              key={segment}
            >
              {label}
            </Link>
          ))}
          <ThemeToggle labels={themeLabels} />
          <LocaleMenu
            locale={locale}
            label={labels.locale}
            routeForLocale={routeForLocale}
          />
          <NavigationAuthAction
            authenticated={authenticated}
            labels={{
              signIn: labels.signIn,
              signOut: labels.signOut,
              signingOut: labels.signingOut,
              signOutFailed: labels.signOutFailed,
            }}
            locale={locale}
            variant="desktop"
          />
        </div>
        <button
          aria-controls="mobile-navigation"
          aria-expanded={open}
          aria-label={open ? labels.closeMenu : labels.menu}
          className="hover:bg-surface-muted grid size-11 place-items-center rounded-md md:hidden"
          onClick={() => setOpen((value) => !value)}
          type="button"
        >
          {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>
      </nav>
      {open ? (
        <div className="bg-background border-t md:hidden" id="mobile-navigation">
          <div className="shell grid gap-1 py-3">
            {links.map(([segment, label]) => (
              <Link
                className="hover:bg-surface-muted rounded-md px-3 py-3 font-medium"
                href={`/${locale}/${segment}`}
                key={segment}
                onClick={() => setOpen(false)}
              >
                {label}
              </Link>
            ))}
            <div className="mt-2 flex gap-2 border-t pt-3">
              {(["en", "fa", "ps"] as AppLocale[]).map((nextLocale) => (
                <Link
                  className={`rounded-md px-3 py-2 text-sm ${nextLocale === locale ? "bg-surface-muted font-semibold" : "hover:bg-surface-muted"}`}
                  href={routeForLocale(nextLocale)}
                  key={nextLocale}
                  onClick={() => setOpen(false)}
                >
                  {localeNames[nextLocale]}
                </Link>
              ))}
            </div>
            <div className="mt-2 border-t pt-3">
              <ThemeToggle labels={themeLabels} showLabel />
            </div>
            <NavigationAuthAction
              authenticated={authenticated}
              labels={{
                signIn: labels.signIn,
                signOut: labels.signOut,
                signingOut: labels.signingOut,
                signOutFailed: labels.signOutFailed,
              }}
              locale={locale}
              onSubmit={() => setOpen(false)}
              variant="mobile"
            />
          </div>
        </div>
      ) : null}
    </header>
  );
}

function LocaleMenu({
  locale,
  label,
  routeForLocale,
}: {
  locale: AppLocale;
  label: string;
  routeForLocale: (locale: AppLocale) => string;
}) {
  return (
    <details className="relative">
      <summary className="hover:bg-surface-muted flex cursor-pointer list-none items-center gap-1 rounded-md px-3 py-2 text-sm font-medium">
        {localeNames[locale]}
        <ChevronDown aria-hidden="true" size={15} />
      </summary>
      <div
        aria-label={label}
        className="bg-surface absolute end-0 top-full z-40 mt-1 grid min-w-28 rounded-md border p-1 shadow-sm"
      >
        {(["en", "fa", "ps"] as AppLocale[]).map((nextLocale) => (
          <Link
            className="hover:bg-surface-muted rounded px-3 py-2 text-sm"
            href={routeForLocale(nextLocale)}
            key={nextLocale}
          >
            {localeNames[nextLocale]}
          </Link>
        ))}
      </div>
    </details>
  );
}
