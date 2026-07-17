import Link from "next/link";
import { EmptyState } from "@/components/ui/empty-state";
import { getAdminListings } from "@/lib/admin/repository";
import { requireAdministrator } from "@/lib/auth/require-user";
export default async function AttractionsPage({
  params,
}: {
  params: Promise<{ locale: "en" | "fa" | "ps" }>;
}) {
  const { locale } = await params;
  const { supabase } = await requireAdministrator(locale);
  const rows = await getAdminListings(supabase, "attraction", locale);
  return (
    <section className="shell section-space">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="eyebrow">Administration</p>
          <h1 className="text-4xl font-semibold">Attractions</h1>
        </div>
        <Link
          className="bg-primary text-primary-foreground rounded-md px-4 py-3 font-semibold"
          href={`/${locale}/admin/attractions/new`}
        >
          Add attraction
        </Link>
      </div>
      {rows.length ? (
        <div className="mt-8 grid gap-3">
          {rows.map((row) => (
            <article
              className="bg-surface flex items-center justify-between rounded-lg border p-4"
              key={row.id}
            >
              <div>
                <h2 className="font-semibold">{row.title}</h2>
                <p className="text-muted-foreground text-sm">
                  {row.category} · {row.is_active ? "Active" : "Draft"}
                </p>
              </div>
              <Link
                className="text-primary underline"
                href={`/${locale}/admin/attractions/${row.id}`}
              >
                Edit
              </Link>
            </article>
          ))}
        </div>
      ) : (
        <div className="mt-8">
          <EmptyState
            title="No attractions yet"
            description="Create a localized place listing to begin."
          />
        </div>
      )}
    </section>
  );
}
