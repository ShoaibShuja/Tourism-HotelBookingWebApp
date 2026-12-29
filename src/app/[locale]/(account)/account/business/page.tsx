import Link from "next/link";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { submitApplication, submitHotelRequest } from "@/app/actions/business";
import { requireUser } from "@/lib/auth/require-user";
import type { AppLocale } from "@/i18n/routing";

export const dynamic = "force-dynamic";
export default async function BusinessPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: AppLocale }>;
  searchParams: Promise<{ result?: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [{ supabase, user }, t, query] = await Promise.all([
    requireUser(locale),
    getTranslations("Business"),
    searchParams,
  ]);
  const [account, applications, requests, hotels, bookings] = await Promise.all([
    supabase
      .from("business_accounts")
      .select("active, expires_at")
      .eq("user_id", user.id)
      .maybeSingle(),
    supabase
      .from("business_applications")
      .select("id, status, business_name")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("business_hotel_requests")
      .select("id, status, request_type, details, review_note")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),
    supabase.from("hotels").select("id, slug").order("slug"),
    supabase
      .from("bookings")
      .select("id, hotel_id, check_in, check_out, status")
      .neq("user_id", user.id)
      .order("created_at", { ascending: false }),
  ]);
  if (
    account.error ||
    applications.error ||
    requests.error ||
    hotels.error ||
    bookings.error
  )
    throw (
      account.error ??
      applications.error ??
      requests.error ??
      hotels.error ??
      bookings.error
    );
  const active =
    !!account.data?.active &&
    (!account.data.expires_at || new Date(account.data.expires_at) > new Date());
  return (
    <section className="shell section-space space-y-8">
      <Link href={`/${locale}/account`} className="text-primary underline">
        {t("back")}
      </Link>
      <h1 className="text-3xl font-semibold">{t("title")}</h1>
      <p>{t("offline")}</p>
      {query.result && (
        <p role={query.result === "sent" ? "status" : "alert"}>
          {t(query.result === "sent" ? "sent" : "failed")}
        </p>
      )}
      <p>{active ? t("active") : t("inactive")}</p>
      {account.data?.expires_at && (
        <p>
          {t("expires")}:{" "}
          {new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(
            new Date(account.data.expires_at),
          )}
        </p>
      )}
      {!active && !applications.data.some((a) => a.status === "pending") && (
        <form
          action={submitApplication.bind(null, locale)}
          className="grid max-w-xl gap-3"
        >
          <h2 className="text-xl font-semibold">{t("apply")}</h2>
          <label className="grid gap-1">
            {t("businessName")}
            <input
              name="name"
              required
              maxLength={160}
              className="bg-background min-h-11 rounded border px-3"
            />
          </label>
          <label className="grid gap-1">
            {t("contact")}
            <input
              name="contact"
              required
              maxLength={500}
              className="bg-background min-h-11 rounded border px-3"
            />
          </label>
          <label className="grid gap-1">
            {t("notes")}
            <textarea
              name="notes"
              maxLength={2000}
              className="bg-background rounded border p-3"
            />
          </label>
          <button className="bg-primary text-primary-foreground min-h-11 rounded px-4">
            {t("apply")}
          </button>
        </form>
      )}
      <section>
        <h2 className="text-xl font-semibold">{t("applications")}</h2>
        {applications.data.length ? (
          <ul className="mt-3 space-y-2">
            {applications.data.map((a) => (
              <li key={a.id}>
                {a.business_name}:{" "}
                {t(
                  a.status === "approved"
                    ? "approved"
                    : a.status === "rejected"
                      ? "rejected"
                      : "pending",
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p>{t("empty")}</p>
        )}
      </section>
      {active && (
        <form
          action={submitHotelRequest.bind(null, locale)}
          className="grid max-w-xl gap-3"
        >
          <h2 className="text-xl font-semibold">{t("hotelRequest")}</h2>
          <p>{t("requestHelp")}</p>
          <label className="grid gap-1">
            {t("requestType")}
            <select name="type" className="bg-background min-h-11 rounded border px-3">
              <option value="create">{t("create")}</option>
              <option value="manage">{t("manage")}</option>
              <option value="change">{t("change")}</option>
            </select>
          </label>
          <label className="grid gap-1">
            {t("hotel")}
            <select name="hotel" className="bg-background min-h-11 rounded border px-3">
              <option value="">{t("newHotel")}</option>
              {hotels.data.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.slug}
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-1">
            {t("details")}
            <textarea
              name="details"
              required
              maxLength={10000}
              rows={6}
              className="bg-background rounded border p-3"
            />
          </label>
          <button className="bg-primary text-primary-foreground min-h-11 rounded px-4">
            {t("submit")}
          </button>
        </form>
      )}
      {active && (
        <section>
          <h2 className="text-xl font-semibold">{t("bookings")}</h2>
          {bookings.data.length ? (
            <ul className="mt-3 space-y-2">
              {bookings.data.map((b) => (
                <li key={b.id} className="rounded border p-3">
                  {hotels.data.find((h) => h.id === b.hotel_id)?.slug ?? t("hotel")} �{" "}
                  {b.check_in} � {b.check_out} �{" "}
                  {t(
                    b.status === "confirmed"
                      ? "confirmed"
                      : b.status === "completed"
                        ? "completed"
                        : b.status === "rejected"
                          ? "rejected"
                          : "pending",
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p>{t("empty")}</p>
          )}
        </section>
      )}
      <section>
        <h2 className="text-xl font-semibold">{t("requests")}</h2>
        {requests.data.length ? (
          <ul className="mt-3 space-y-4">
            {requests.data.map((r) => (
              <li className="rounded border p-4" key={r.id}>
                <p>
                  {t(
                    r.request_type === "create"
                      ? "create"
                      : r.request_type === "manage"
                        ? "manage"
                        : "change",
                  )}{" "}
                  �{" "}
                  {t(
                    r.status === "approved"
                      ? "approved"
                      : r.status === "rejected"
                        ? "rejected"
                        : "pending",
                  )}
                </p>
                <p className="whitespace-pre-wrap">{r.details}</p>
                {r.review_note && <p>{r.review_note}</p>}
              </li>
            ))}
          </ul>
        ) : (
          <p>{t("empty")}</p>
        )}
      </section>
    </section>
  );
}
