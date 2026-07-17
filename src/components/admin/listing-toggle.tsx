"use client";
import { useState } from "react";
import { setListingActive } from "@/app/actions/admin";
export function ListingToggle({
  kind,
  id,
  active,
  locale,
}: {
  kind: "hotel" | "attraction";
  id: string;
  active: boolean;
  locale: "en" | "fa" | "ps";
}) {
  const [message, setMessage] = useState("");
  async function toggle() {
    if (
      !window.confirm(
        active
          ? "Deactivate this listing? It will no longer be public."
          : "Activate this listing? It must have an image.",
      )
    )
      return;
    const result = await setListingActive(kind, id, !active, locale);
    setMessage(
      result.ok ? "Listing updated." : "Add at least one image before activation.",
    );
  }
  return (
    <div className="mt-5">
      <button className="rounded-md border px-4 py-2 font-semibold" onClick={toggle}>
        {active ? "Deactivate" : "Activate"}
      </button>
      {message ? (
        <p aria-live="polite" className="text-muted-foreground mt-2 text-sm">
          {message}
        </p>
      ) : null}
    </div>
  );
}
