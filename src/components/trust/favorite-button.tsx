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
}: {
  kind: "hotel" | "attraction";
  listingId: string;
  locale: string;
  initialFavorite: boolean;
  signedIn: boolean;
  labels: { add: string; remove: string; signIn: string };
}) {
  const [favorite, setFavoriteState] = useState(initialFavorite);
  const [pending, startTransition] = useTransition();
  if (!signedIn)
    return (
      <Link
        className="mt-4 inline-flex min-h-11 items-center rounded-md border px-4 font-medium"
        href={`/${locale}/auth/sign-in?next=/${locale}/${kind === "hotel" ? "hotels" : "attractions"}`}
      >
        {labels.signIn}
      </Link>
    );
  function toggle() {
    const next = !favorite;
    startTransition(async () => {
      const result = await setFavorite({ kind, listingId, isFavorite: next }, locale);
      if (result.ok) setFavoriteState(next);
    });
  }
  return (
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
  );
}
