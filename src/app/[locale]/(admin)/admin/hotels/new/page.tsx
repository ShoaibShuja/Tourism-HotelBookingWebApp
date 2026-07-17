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
  return (
    <section className="shell section-space">
      <p className="eyebrow">Administration</p>
      <h1 className="text-4xl font-semibold">New hotel</h1>
      <ListingForm
        kind="hotel"
        locale={locale}
        references={await getAdminReferences(supabase, locale)}
      />
    </section>
  );
}
