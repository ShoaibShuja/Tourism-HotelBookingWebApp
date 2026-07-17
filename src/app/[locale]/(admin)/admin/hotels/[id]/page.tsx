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
  const [hotelResult, refs] = await Promise.all([
    supabase
      .from("hotels")
      .select(
        "id, slug, city_id, latitude, longitude, star_rating, base_price_afn, max_guests, is_active",
      )
      .eq("id", id)
      .maybeSingle(),
    getAdminReferences(supabase, locale),
  ]);
  if (hotelResult.error) throw hotelResult.error;
  if (!hotelResult.data) notFound();
  const { data: translations, error } = await supabase
    .from("hotel_translations")
    .select("locale, title, summary, description, category, address")
    .eq("hotel_id", id);
  if (error) throw error;
  const content = Object.fromEntries(translations.map((row) => [row.locale, row]));
  const h = hotelResult.data;
  return (
    <section className="shell section-space">
      <p className="eyebrow">Administration</p>
      <h1 className="text-4xl font-semibold">Edit hotel</h1>
      <Link
        className="text-primary mt-3 inline-block underline"
        href={`/${locale}/hotels/${h.slug}`}
      >
        Preview public page
      </Link>
      <ListingToggle kind="hotel" id={id} active={h.is_active} locale={locale} />
      <div className="mt-5">
        <ImageManager kind="hotel" listingId={id} locale={locale} />
      </div>
      <ListingForm
        kind="hotel"
        locale={locale}
        references={refs}
        initial={{
          id,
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
    </section>
  );
}
