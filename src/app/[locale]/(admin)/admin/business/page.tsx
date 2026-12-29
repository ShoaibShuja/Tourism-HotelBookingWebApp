import Link from "next/link";
import { getTranslations, setRequestLocale } from "next-intl/server";
import {
  changeAccess,
  decideApplication,
  decideHotelRequest,
} from "@/app/actions/business";
import { requireAdministrator } from "@/lib/auth/require-user";
import type { AppLocale } from "@/i18n/routing";

export const dynamic = "force-dynamic";
export default async function BusinessAdmin({
  params,
  searchParams,
}: {
  params: Promise<{ locale: AppLocale }>;
  searchParams: Promise<{ result?: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [{ supabase }, t, query] = await Promise.all([
    requireAdministrator(locale),
    getTranslations("Business"),
    searchParams,
  ]);
  const [apps, accounts, requests, hotels] = await Promise.all([
    supabase
      .from("business_applications")
      .select("id,user_id,business_name,contact_details,notes,status")
      .order("created_at", { ascending: false }),
    supabase
      .from("business_accounts")
      .select("user_id,active,expires_at")
      .order("updated_at", { ascending: false }),
    supabase
      .from("business_hotel_requests")
      .select("id,user_id,hotel_id,request_type,details,status,review_note")
      .order("created_at", { ascending: false }),
    supabase.from("hotels").select("id,slug").order("slug"),
  ]);
  if (apps.error || accounts.error || requests.error || hotels.error)
    throw apps.error ?? accounts.error ?? requests.error ?? hotels.error;
  return (
    <section className="shell section-space space-y-8">
      <Link href={`/${locale}/admin`} className="text-primary underline">
        {t("adminBack")}
      </Link>
      <h1 className="text-3xl font-semibold">{t("adminTitle")}</h1>
      {query.result && (
        <p role={query.result === "saved" ? "status" : "alert"}>
          {t(query.result === "saved" ? "saved" : "failed")}
        </p>
      )}
      <section>
        <h2 className="text-xl font-semibold">{t("applications")}</h2>
        {apps.data.length ? (
          <ul className="mt-3 space-y-4">
            {apps.data.map((a) => (
              <li key={a.id} className="space-y-2 rounded border p-4">
                <p>
                  <strong>{a.business_name}</strong> �{" "}
                  {t(
                    a.status === "approved"
                      ? "approved"
                      : a.status === "rejected"
                        ? "rejected"
                        : "pending",
                  )}
                </p>
                <p>{a.contact_details}</p>
                <p className="whitespace-pre-wrap">{a.notes}</p>
                {a.status === "pending" && (
                  <form
                    action={decideApplication.bind(null, locale)}
                    className="flex flex-wrap items-end gap-3"
                  >
                    <input type="hidden" name="id" value={a.id} />
                    <label className="grid gap-1">
                      {t("expiryOptional")}
                      <input
                        type="date"
                        name="expiry"
                        className="bg-background min-h-11 rounded border px-3"
                      />
                    </label>
                    <button
                      name="decision"
                      value="approve"
                      className="min-h-11 rounded border px-4"
                    >
                      {t("approve")}
                    </button>
                    <button
                      name="decision"
                      value="reject"
                      className="min-h-11 rounded border px-4"
                    >
                      {t("reject")}
                    </button>
                  </form>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p>{t("empty")}</p>
        )}
      </section>
      <section>
        <h2 className="text-xl font-semibold">{t("accounts")}</h2>
        {accounts.data.length ? (
          <ul className="mt-3 space-y-4">
            {accounts.data.map((a) => (
              <li key={a.user_id} className="rounded border p-4">
                <p>
                  {apps.data.find((x) => x.user_id === a.user_id)?.business_name ??
                    a.user_id}{" "}
                  � {a.active ? t("active") : t("inactive")}
                </p>
                <form
                  action={changeAccess.bind(null, locale)}
                  className="mt-2 flex flex-wrap items-end gap-3"
                >
                  <input type="hidden" name="id" value={a.user_id} />
                  <label className="grid gap-1">
                    {t("expiryOptional")}
                    <input
                      type="date"
                      name="expiry"
                      defaultValue={a.expires_at?.slice(0, 10) ?? ""}
                      className="bg-background min-h-11 rounded border px-3"
                    />
                  </label>
                  <button
                    name="active"
                    value="true"
                    className="min-h-11 rounded border px-4"
                  >
                    {t("activate")}
                  </button>
                  <button
                    name="active"
                    value="false"
                    className="min-h-11 rounded border px-4"
                  >
                    {t("revoke")}
                  </button>
                </form>
              </li>
            ))}
          </ul>
        ) : (
          <p>{t("empty")}</p>
        )}
      </section>
      <section>
        <h2 className="text-xl font-semibold">{t("requests")}</h2>
        {requests.data.length ? (
          <ul className="mt-3 space-y-4">
            {requests.data.map((r) => (
              <li key={r.id} className="space-y-2 rounded border p-4">
                <p>
                  {apps.data.find((a) => a.user_id === r.user_id)?.business_name ??
                    r.user_id}{" "}
                  �{" "}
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
                {r.hotel_id && (
                  <Link
                    className="text-primary underline"
                    href={`/${locale}/admin/hotels/${r.hotel_id}`}
                  >
                    {t("editHotel")}
                  </Link>
                )}
                {r.status === "pending" && (
                  <form
                    action={decideHotelRequest.bind(null, locale)}
                    className="grid max-w-xl gap-3"
                  >
                    <p>{t("reviewHelp")}</p>
                    <input type="hidden" name="id" value={r.id} />
                    <label className="grid gap-1">
                      {t("createdHotel")}
                      <select
                        name="hotel"
                        className="bg-background min-h-11 rounded border px-3"
                      >
                        <option value="">{t("none")}</option>
                        {hotels.data.map((h) => (
                          <option key={h.id} value={h.id}>
                            {h.slug}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="grid gap-1">
                      {t("notes")}
                      <textarea
                        name="note"
                        maxLength={2000}
                        className="bg-background rounded border p-3"
                      />
                    </label>
                    <div className="flex gap-3">
                      <button
                        name="decision"
                        value="approve"
                        className="min-h-11 rounded border px-4"
                      >
                        {t("approve")}
                      </button>
                      <button
                        name="decision"
                        value="reject"
                        className="min-h-11 rounded border px-4"
                      >
                        {t("reject")}
                      </button>
                    </div>
                  </form>
                )}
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
