"use client";

import Link from "next/link";
import { useActionState, useId } from "react";
import { signOutFromNavigation, type SignOutState } from "@/app/actions/auth";
import type { AppLocale } from "@/i18n/routing";

const initialState: SignOutState = { error: null };

export function NavigationAuthAction({
  authenticated,
  locale,
  labels,
  variant,
  onSubmit,
}: {
  authenticated: boolean;
  locale: AppLocale;
  labels: {
    signIn: string;
    signOut: string;
    signingOut: string;
    signOutFailed: string;
  };
  variant: "desktop" | "mobile";
  onSubmit?: () => void;
}) {
  if (!authenticated) {
    return (
      <Link
        className={
          variant === "desktop"
            ? "bg-primary text-primary-foreground hover:bg-primary-hover rounded-md px-4 py-2 text-sm font-semibold"
            : "bg-primary text-primary-foreground mt-2 rounded-md px-4 py-3 text-center font-semibold"
        }
        href={`/${locale}/auth/sign-in`}
        onClick={onSubmit}
      >
        {labels.signIn}
      </Link>
    );
  }

  return (
    <SignOutForm labels={labels} locale={locale} onSubmit={onSubmit} variant={variant} />
  );
}

function SignOutForm({
  locale,
  labels,
  variant,
  onSubmit,
}: Omit<Parameters<typeof NavigationAuthAction>[0], "authenticated">) {
  const errorId = useId();
  const [state, formAction, pending] = useActionState(
    signOutFromNavigation.bind(null, locale),
    initialState,
  );

  return (
    <form
      action={formAction}
      className={variant === "desktop" ? "relative" : "mt-2 grid"}
      onSubmit={onSubmit}
    >
      <button
        aria-describedby={state.error ? errorId : undefined}
        className={
          variant === "desktop"
            ? "border-primary text-primary hover:bg-primary hover:text-primary-foreground rounded-md border px-4 py-2 text-sm font-semibold transition-colors disabled:cursor-wait disabled:opacity-60"
            : "border-primary text-primary hover:bg-primary hover:text-primary-foreground rounded-md border px-4 py-3 text-center font-semibold transition-colors disabled:cursor-wait disabled:opacity-60"
        }
        disabled={pending}
        type="submit"
      >
        {pending ? labels.signingOut : labels.signOut}
      </button>
      {state.error ? (
        <p
          className={
            variant === "desktop"
              ? "bg-status-rejected-background text-status-rejected-foreground absolute end-0 top-full z-50 mt-2 w-56 rounded-md border p-2 text-xs"
              : "text-status-rejected-foreground mt-2 text-sm"
          }
          id={errorId}
          role="alert"
        >
          {labels.signOutFailed}
        </p>
      ) : null}
    </form>
  );
}
