import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { AvailabilityForm } from "@/components/admin/availability-form";
import { getAdminListings } from "@/lib/admin/repository";
import { requireAdministrator } from "@/lib/auth/require-user";
import { formatDate } from "@/lib/format";
import type { AppLocale } from "@/i18n/routing";

export default async function AvailabilityPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: AppLocale }>;
  searchParams: Promise<{ hotel?: string | string[] }>;
}) {
  const [{ locale }, query] = await Promise.all([params, searchParams]);
  const { supabase } = await requireAdministrator(locale);
  const [t, hotels] = await Promise.all([
    getTranslations("HotelAdmin"),
    getAdminListings(supabase, "hotel", locale),
  ]);
  const hotelId = hotels.find((hotel) => hotel.id === query.hotel)?.id;
  const request = supabase
    .from("availability_blocks")
    .select("id, hotel_id, check_in, check_out, note")
    .order("check_in");
  if (hotelId) request.eq("hotel_id", hotelId);
  const blocks = await request;
  if (blocks.error) throw blocks.error;
  const titles = new Map(hotels.map((hotel) => [hotel.id, hotel.title]));
  return (
    <section className="shell section-space">
      <Link href={`/${locale}/admin/hotels`} className="text-primary text-sm underline">
        {t("hotels")}
      </Link>
      <h1 className="mt-3 text-4xl font-semibold">{t("availability")}</h1>
      {hotels.length ? (
        <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(18rem,22rem)_minmax(0,1fr)]">
          <div className="bg-surface rounded-xl border p-4">
            <AvailabilityForm
              hotels={hotels}
              locale={locale}
              hotelId={hotelId}
              key={hotelId ?? "all"}
            />
          </div>
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xl font-semibold">{t("currentBlocks")}</h2>
              {hotelId ? (
                <Link
                  href={`/${locale}/admin/availability`}
                  className="text-primary text-sm underline"
                >
                  {t("allHotels")}
                </Link>
              ) : null}
            </div>
            {blocks.data.length ? (
              <ul className="bg-surface mt-3 divide-y rounded-xl border">
                {blocks.data.map((block) => (
                  <li className="p-4" key={block.id}>
                    <p className="font-semibold">
                      {titles.get(block.hotel_id) ?? t("hotel")}
                    </p>
                    <p className="text-muted-foreground text-sm">
                      {t("dateRange", {
                        start: formatDate(block.check_in, locale),
                        end: formatDate(block.check_out, locale),
                      })}
                    </p>
                    {block.note ? (
                      <p className="mt-1 text-sm break-words">{block.note}</p>
                    ) : null}
                    <details className="mt-2">
                      <summary className="text-primary min-h-10 w-fit cursor-pointer py-2 text-sm font-medium">
                        {t("editBlock")}
                      </summary>
                      <AvailabilityForm
                        hotels={hotels}
                        locale={locale}
                        key={`${block.hotel_id}-${block.check_in}-${block.check_out}-${block.note}`}
                        initial={{
                          id: block.id,
                          hotelId: block.hotel_id,
                          checkIn: block.check_in,
                          checkOut: block.check_out,
                          note: block.note ?? "",
                        }}
                      />
                    </details>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="bg-surface-muted mt-3 rounded-md border p-4 text-sm">
                {t("noBlocks")}
              </p>
            )}
          </div>
        </div>
      ) : (
        <p className="text-muted-foreground mt-6">{t("noHotels")}</p>
      )}
    </section>
  );
}
