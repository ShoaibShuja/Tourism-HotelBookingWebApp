"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { transitionBooking } from "@/app/actions/admin";
import type { AppLocale } from "@/i18n/routing";
import type { BookingStatus } from "@/lib/supabase/database.types";

export function BookingActions({
  id,
  locale,
  status,
  canComplete,
}: {
  id: string;
  locale: AppLocale;
  status: BookingStatus;
  canComplete?: boolean;
}) {
  const t = useTranslations("HotelAdmin");
  const [notice, setNotice] = useState<{ text: string; failed: boolean }>();
  const [pending, setPending] = useState(false);

  async function run(action: "confirm" | "reject" | "complete", reason?: string) {
    setPending(true);
    setNotice(undefined);
    try {
      const result = await transitionBooking({ bookingId: id, action, reason }, locale);
      setNotice({
        failed: !result.ok,
        text: t(
          result.ok
            ? "saved"
            : result.code === "conflict"
              ? "bookingConflict"
              : "actionFailed",
        ),
      });
    } catch {
      setNotice({ failed: true, text: t("actionFailed") });
    } finally {
      setPending(false);
    }
  }

  const primary =
    "min-h-11 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-60";
  return (
    <div className="grid gap-3">
      {status === "pending" ? (
        <div className="grid gap-3">
          <button
            className={`${primary} w-fit`}
            disabled={pending}
            type="button"
            onClick={() => run("confirm")}
          >
            {t(pending ? "working" : "confirmBooking")}
          </button>
          <details>
            <summary className="text-destructive min-h-11 w-fit cursor-pointer py-2 font-medium">
              {t("rejectBooking")}
            </summary>
            <form
              className="grid max-w-md gap-2"
              onSubmit={(event) => {
                event.preventDefault();
                const reason = String(
                  new FormData(event.currentTarget).get("reason") ?? "",
                ).trim();
                if (reason) void run("reject", reason);
                else setNotice({ failed: true, text: t("reasonRequired") });
              }}
            >
              <label className="grid gap-1 text-sm">
                {t("rejectionReason")}
                <textarea
                  className="bg-background rounded-md border p-2"
                  name="reason"
                  maxLength={1000}
                  required
                />
              </label>
              <button
                className="text-destructive min-h-11 w-fit rounded-md border px-4 text-sm font-semibold"
                disabled={pending}
                type="submit"
              >
                {t("sendRejection")}
              </button>
            </form>
          </details>
        </div>
      ) : null}
      {status === "confirmed" ? (
        canComplete ? (
          <button
            className={`${primary} w-fit`}
            disabled={pending}
            type="button"
            onClick={() => run("complete")}
          >
            {t(pending ? "working" : "completeBooking")}
          </button>
        ) : (
          <p className="text-muted-foreground text-sm">{t("completeLater")}</p>
        )
      ) : null}
      {notice ? (
        <p
          className={`text-sm ${notice.failed ? "text-destructive" : "text-primary"}`}
          role={notice.failed ? "alert" : "status"}
        >
          {notice.text}
        </p>
      ) : null}
    </div>
  );
}
