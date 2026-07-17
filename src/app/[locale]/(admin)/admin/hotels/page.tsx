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
  const hotels = await getAdminListings(supabase, "hotel", locale);
  return (
    <section className="shell section-space">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="eyebrow">Administration</p>
          <h1 className="text-4xl font-semibold">Hotels</h1>
        </div>
        <Link
          className="bg-primary text-primary-foreground rounded-md px-4 py-3 font-semibold"
          href={`/${locale}/admin/hotels/new`}
        >
          Add hotel
        </Link>
      </div>
      {hotels.length ? (
        <div className="bg-surface mt-8 overflow-x-auto rounded-lg border">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="text-muted-foreground border-b">
                <th className="p-4">Hotel</th>
                <th className="p-4">Category</th>
                <th className="p-4">Status</th>
                <th className="p-4">Action</th>
              </tr>
            </thead>
            <tbody>
              {hotels.map((hotel) => (
                <tr className="border-b last:border-0" key={hotel.id}>
                  <td className="p-4 font-medium">{hotel.title}</td>
                  <td className="p-4">{hotel.category}</td>
                  <td className="p-4">{hotel.is_active ? "Active" : "Draft"}</td>
                  <td className="p-4">
                    <Link
                      className="text-primary underline"
                      href={`/${locale}/admin/hotels/${hotel.id}`}
                    >
                      Edit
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
            title="No hotels yet"
            description="Create a hotel draft, then add its localized details and images."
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
