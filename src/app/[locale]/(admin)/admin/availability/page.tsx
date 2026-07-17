import { AvailabilityForm } from "@/components/admin/availability-form";
import { getAdminListings } from "@/lib/admin/repository";
import { requireAdministrator } from "@/lib/auth/require-user";
export default async function AvailabilityPage({
  params,
}: {
  params: Promise<{ locale: "en" | "fa" | "ps" }>;
}) {
  const { locale } = await params;
  const { supabase } = await requireAdministrator(locale);
  const [hotels, blocks] = await Promise.all([
    getAdminListings(supabase, "hotel", locale),
    supabase
      .from("availability_blocks")
      .select("id, hotel_id, check_in, check_out, note, created_at")
      .order("check_in"),
  ]);
  if (blocks.error) throw blocks.error;
  const titles = new Map(hotels.map((hotel) => [hotel.id, hotel.title]));
  return (
    <section className="shell section-space">
      <p className="eyebrow">Administration</p>
      <h1 className="text-4xl font-semibold">Availability</h1>
      <div className="mt-8 grid gap-8 lg:grid-cols-[22rem_1fr]">
        <AvailabilityForm
          hotels={hotels.map((hotel) => ({ id: hotel.id, title: hotel.title }))}
          locale={locale}
        />
        <div>
          <h2 className="text-xl font-semibold">Current blocks</h2>
          <div className="mt-3 grid gap-2">
            {blocks.data.length ? (
              blocks.data.map((block) => (
                <article className="bg-surface rounded-md border p-4" key={block.id}>
                  <strong>{titles.get(block.hotel_id) ?? "Hotel"}</strong>
                  <p className="text-muted-foreground text-sm">
                    {block.check_in} to {block.check_out}
                  </p>
                  {block.note ? <p className="mt-1 text-sm">{block.note}</p> : null}
                </article>
              ))
            ) : (
              <p className="bg-surface-muted rounded-md border p-4">
                No availability blocks.
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
