"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import { useState, useTransition } from "react";
import { setFavorite } from "@/app/actions/trust";

export function FavoriteButton({
  kind,
  listingId,
  locale,
  initialFavorite,
  signedIn,
  labels,
  returnPath,
}: {
  kind: "hotel" | "attraction";
  listingId: string;
  locale: string;
  initialFavorite: boolean;
  signedIn: boolean;
  labels: { add: string; remove: string; signIn: string; failed?: string };
  returnPath?: string;
}) {
  const [favorite, setFavoriteState] = useState(initialFavorite);
  const [failed, setFailed] = useState(false);
  const [pending, startTransition] = useTransition();
  if (!signedIn)
    return (
      <Link
        className="mt-4 inline-flex min-h-11 items-center rounded-md border px-4 font-medium"
        href={`/${locale}/auth/sign-in?${new URLSearchParams({ next: returnPath ?? `/${locale}/${kind === "hotel" ? "hotels" : "attractions"}` })}`}
      >
        {labels.signIn}
      </Link>
    );
  function toggle() {
    const next = !favorite;
    startTransition(async () => {
      setFailed(false);
      try {
        const result = await setFavorite({ kind, listingId, isFavorite: next }, locale);
        if (result.ok) setFavoriteState(next);
        else setFailed(true);
      } catch {
        setFailed(true);
      }
    });
  }
  return (
    <div>
      <button
        aria-pressed={favorite}
        className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-md border px-4 font-medium"
        disabled={pending}
        onClick={toggle}
        type="button"
      >
        <Heart
          aria-hidden="true"
          className={favorite ? "fill-primary text-primary size-4" : "size-4"}
        />
        {favorite ? labels.remove : labels.add}
      </button>
      {failed && labels.failed ? (
        <p className="text-destructive mt-1 text-sm" role="alert">
          {labels.failed}
        </p>
      ) : null}
    </div>
  );
}
