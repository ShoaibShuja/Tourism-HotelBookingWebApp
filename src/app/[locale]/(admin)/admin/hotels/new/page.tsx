import { getTranslations } from "next-intl/server";
import { ListingForm } from "@/components/admin/listing-form";
import { getAdminReferences } from "@/lib/admin/repository";
import { requireAdministrator } from "@/lib/auth/require-user";
export default async function NewHotel({
  params,
}: {
  params: Promise<{ locale: "en" | "fa" | "ps" }>;
}) {
  const { locale } = await params;
  const { supabase } = await requireAdministrator(locale);
  const t = await getTranslations("HotelAdmin");
  return (
    <section className="shell section-space">
      <h1 className="text-4xl font-semibold">{t("addHotel")}</h1>
      <ListingForm
        kind="hotel"
        locale={locale}
        references={await getAdminReferences(supabase, locale)}
      />
    </section>
  );
}
