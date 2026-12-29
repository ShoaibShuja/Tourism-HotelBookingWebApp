"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { setListingActive } from "@/app/actions/admin";
import type { AppLocale } from "@/i18n/routing";

export function ListingToggle({
  kind,
  id,
  active,
  locale,
}: {
  kind: "hotel" | "attraction";
  id: string;
  active: boolean;
  locale: AppLocale;
}) {
  const t = useTranslations("HotelAdmin");
  const [notice, setNotice] = useState<{ text: string; failed: boolean }>();
  const [pending, setPending] = useState(false);

  async function toggle() {
    if (active && !window.confirm(t("unpublishConfirm"))) return;
    setPending(true);
    setNotice(undefined);
    try {
      const result = await setListingActive(kind, id, !active, locale);
      setNotice({
        failed: !result.ok,
        text: t(
          result.ok
            ? "saved"
            : result.code === "invalid"
              ? "publishRequirements"
              : "actionFailed",
        ),
      });
    } catch {
      setNotice({ failed: true, text: t("actionFailed") });
    } finally {
      setPending(false);
    }
  }

  return (
    <div>
      <button
        className="min-h-11 rounded-md border px-4 font-semibold disabled:opacity-60"
        disabled={pending}
        onClick={toggle}
        type="button"
      >
        {t(pending ? "working" : active ? "unpublish" : "publish")}
      </button>
      {notice ? (
        <p
          className={`mt-2 text-sm ${notice.failed ? "text-destructive" : "text-primary"}`}
          role={notice.failed ? "alert" : "status"}
        >
          {notice.text}
        </p>
      ) : null}
    </div>
  );
}
