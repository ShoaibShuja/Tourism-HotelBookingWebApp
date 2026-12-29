import { getTranslations } from "next-intl/server";
import Link from "next/link";
import { EmptyState } from "@/components/ui/empty-state";
import { getAdminListings } from "@/lib/admin/repository";
import { requireAdministrator } from "@/lib/auth/require-user";
export default async function HotelsPage({
  params,
}: {
  params: Promise<{ locale: "en" | "fa" | "ps" }>;
}) {
  const { locale } = await params;
  const { supabase } = await requireAdministrator(locale);
  const [hotels, t] = await Promise.all([
    getAdminListings(supabase, "hotel", locale),
    getTranslations("HotelAdmin"),
  ]);
  return (
    <section className="shell section-space">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-semibold">{t("hotels")}</h1>
        </div>
        <Link
          className="bg-primary text-primary-foreground rounded-md px-4 py-3 font-semibold"
          href={`/${locale}/admin/hotels/new`}
        >
          {t("addHotel")}
        </Link>
      </div>
      <nav aria-label={t("hotelTools")} className="mt-4 flex flex-wrap gap-2 text-sm">
        <Link
          className="min-h-11 rounded-md border px-3 py-3"
          href={`/${locale}/admin/availability`}
        >
          {t("availability")}
        </Link>
        <Link
          className="min-h-11 rounded-md border px-3 py-3"
          href={`/${locale}/admin/bookings`}
        >
          {t("bookingRequests")}
        </Link>
      </nav>
      {hotels.length ? (
        <div className="bg-surface mt-8 overflow-x-auto rounded-lg border">
          <table className="w-full text-start text-sm">
            <thead>
              <tr className="text-muted-foreground border-b">
                <th className="p-4" scope="col">
                  {t("hotel")}
                </th>
                <th className="p-4" scope="col">
                  {t("category")}
                </th>
                <th className="p-4" scope="col">
                  {t("status")}
                </th>
                <th className="p-4" scope="col">
                  {t("action")}
                </th>
              </tr>
            </thead>
            <tbody>
              {hotels.map((hotel) => (
                <tr className="border-b last:border-0" key={hotel.id}>
                  <td className="p-4 font-medium">{hotel.title}</td>
                  <td className="p-4">{hotel.category}</td>
                  <td className="p-4">{hotel.is_active ? t("published") : t("draft")}</td>
                  <td className="p-4">
                    <Link
                      className="text-primary underline"
                      href={`/${locale}/admin/hotels/${hotel.id}`}
                    >
                      {t("editHotel")}
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="mt-8">
          <EmptyState
            title={t("noHotels")}
            description={t("draftHelp")}
            action={
              <Link
                className="bg-primary text-primary-foreground rounded-md px-4 py-3 font-semibold"
                href={`/${locale}/admin/hotels/new`}
              >
                Add hotel
              </Link>
            }
          />
        </div>
      )}
    </section>
  );
}
