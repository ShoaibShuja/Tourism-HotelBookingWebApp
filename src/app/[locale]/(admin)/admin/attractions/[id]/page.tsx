import Link from "next/link";
import { notFound } from "next/navigation";
import { ListingForm } from "@/components/admin/listing-form";
import { ListingToggle } from "@/components/admin/listing-toggle";
import { getAdminReferences } from "@/lib/admin/repository";
import { requireAdministrator } from "@/lib/auth/require-user";
export default async function AttractionEditor({
  params,
}: {
  params: Promise<{ locale: "en" | "fa" | "ps"; id: string }>;
}) {
  const { locale, id } = await params;
  const { supabase } = await requireAdministrator(locale);
  const [{ data: attraction, error: attractionError }, refs] = await Promise.all([
    supabase
      .from("attractions")
      .select("id, slug, city_id, latitude, longitude, is_active")
      .eq("id", id)
      .maybeSingle(),
    getAdminReferences(supabase, locale),
  ]);
  if (attractionError) throw attractionError;
  if (!attraction) notFound();
  const { data: translations, error } = await supabase
    .from("attraction_translations")
    .select("locale, title, summary, description, category")
    .eq("attraction_id", id);
  if (error) throw error;
  const content = Object.fromEntries(translations.map((row) => [row.locale, row]));
  return (
    <section className="shell section-space">
      <p className="eyebrow">Administration</p>
      <h1 className="text-4xl font-semibold">Edit attraction</h1>
      <Link
        className="text-primary mt-3 inline-block underline"
        href={`/${locale}/attractions/${attraction.slug}`}
      >
        Preview public page
      </Link>
      <ListingToggle
        kind="attraction"
        id={id}
        active={attraction.is_active}
        locale={locale}
      />
      <ListingForm
        kind="attraction"
        locale={locale}
        references={refs}
        initial={{
          id,
          slug: attraction.slug,
          cityId: attraction.city_id,
          latitude: attraction.latitude ?? undefined,
          longitude: attraction.longitude ?? undefined,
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
        }}
      />
    </section>
  );
}
