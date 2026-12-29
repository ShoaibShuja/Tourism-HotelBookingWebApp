import { getTranslations } from "next-intl/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ListingForm } from "@/components/admin/listing-form";
import { ListingToggle } from "@/components/admin/listing-toggle";
import { ImageManager } from "@/components/admin/image-manager";
import { getAdminReferences } from "@/lib/admin/repository";
import { requireAdministrator } from "@/lib/auth/require-user";
export default async function HotelEditor({
  params,
}: {
  params: Promise<{ locale: "en" | "fa" | "ps"; id: string }>;
}) {
  const { locale, id } = await params;
  const { supabase } = await requireAdministrator(locale);
  const [hotelResult, refs, t, amenities, images] = await Promise.all([
    supabase
      .from("hotels")
      .select(
        "id, slug, city_id, latitude, longitude, star_rating, base_price_afn, max_guests, is_active",
      )
      .eq("id", id)
      .maybeSingle(),
    getAdminReferences(supabase, locale),
    getTranslations("HotelAdmin"),
    supabase.from("hotel_amenities").select("amenity_id").eq("hotel_id", id),
    supabase
      .from("hotel_images")
      .select("id, storage_path, alt_en, alt_fa, alt_ps, display_order, is_cover")
      .eq("hotel_id", id)
      .order("display_order"),
  ]);
  if (hotelResult.error) throw hotelResult.error;
  if (!hotelResult.data) notFound();
  const { data: translations, error } = await supabase
    .from("hotel_translations")
    .select("locale, title, summary, description, category, address")
    .eq("hotel_id", id);
  if (error || amenities.error || images.error)
    throw error ?? amenities.error ?? images.error;
  const signed = images.data.length
    ? await supabase.storage.from("hotel-images").createSignedUrls(
        images.data.map((image) => image.storage_path),
        3600,
      )
    : null;
  if (signed?.error) throw signed.error;
  const urls = new Map(signed?.data.map((image) => [image.path, image.signedUrl]));
  const content = Object.fromEntries(translations.map((row) => [row.locale, row]));
  const h = hotelResult.data;
  return (
    <section className="shell section-space">
      <Link className="text-primary text-sm underline" href={`/${locale}/admin/hotels`}>
        {t("hotels")}
      </Link>
      <div className="mt-3 flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-muted-foreground text-sm font-medium">
            {t(h.is_active ? "published" : "draft")}
          </p>
          <h1 className="mt-1 text-4xl font-semibold">
            {content[locale]?.title || t("editHotel")}
          </h1>
        </div>
        <ListingToggle kind="hotel" id={id} active={h.is_active} locale={locale} />
      </div>
      <nav
        aria-label={t("hotelTools")}
        className="text-primary mt-4 flex flex-wrap gap-3 text-sm font-medium"
      >
        <Link
          className="min-h-11 rounded-md border px-3 py-3"
          href={`/${locale}/hotels/${h.slug}?preview=1`}
        >
          {t("previewHotel")}
        </Link>
        <Link
          className="min-h-11 rounded-md border px-3 py-3"
          href={`/${locale}/admin/availability?hotel=${id}`}
        >
          {t("availability")}
        </Link>
        <a className="min-h-11 rounded-md border px-3 py-3" href="#hotel-photos">
          {t("photos")}
        </a>
      </nav>
      <ListingForm
        kind="hotel"
        locale={locale}
        references={refs}
        initial={{
          id,
          amenityIds: amenities.data.map((item) => item.amenity_id),
          slug: h.slug,
          cityId: h.city_id,
          latitude: h.latitude ?? undefined,
          longitude: h.longitude ?? undefined,
          starRating: h.star_rating,
          basePriceAfn: h.base_price_afn,
          maxGuests: h.max_guests,
          title: {
            en: content.en?.title ?? "",
            fa: content.fa?.title ?? "",
            ps: content.ps?.title ?? "",
          },
          summary: {
            en: content.en?.summary ?? "",
            fa: content.fa?.summary ?? "",
            ps: content.ps?.summary ?? "",
          },
          description: {
            en: content.en?.description ?? "",
            fa: content.fa?.description ?? "",
            ps: content.ps?.description ?? "",
          },
          category: {
            en: content.en?.category ?? "",
            fa: content.fa?.category ?? "",
            ps: content.ps?.category ?? "",
          },
          address: {
            en: content.en?.address ?? "",
            fa: content.fa?.address ?? "",
            ps: content.ps?.address ?? "",
          },
        }}
      />
      <div id="hotel-photos" className="mt-8 scroll-mt-24">
        <ImageManager
          kind="hotel"
          listingId={id}
          locale={locale}
          images={images.data.map((image) => ({
            ...image,
            url: urls.get(image.storage_path) ?? null,
          }))}
        />
      </div>
    </section>
  );
}
