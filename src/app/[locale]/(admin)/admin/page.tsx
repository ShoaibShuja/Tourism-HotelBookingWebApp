import { getTranslations, setRequestLocale } from "next-intl/server";
import Link from "next/link";
import { EmptyState } from "@/components/ui/empty-state";
import { getAdminOverview } from "@/lib/admin/repository";
import { requireAdministrator } from "@/lib/auth/require-user";
export default async function AdminPage({
  params,
}: {
  params: Promise<{ locale: "en" | "fa" | "ps" }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, { supabase }] = await Promise.all([
    getTranslations("Admin"),
    requireAdministrator(locale),
  ]);
  const overview = await getAdminOverview(supabase, locale);
  const cards = [
    ["Total bookings", overview.bookings],
    ["Pending requests", overview.pending],
    ["Confirmed stays", overview.confirmed],
    ["Active hotels", overview.hotels],
    ["Active places", overview.attractions],
  ];
  return (
    <section className="shell section-space">
      <p className="eyebrow">{t("title")}</p>
      <h1 className="mt-2 text-4xl font-semibold tracking-tight">{t("title")}</h1>
      <nav className="mt-6 flex flex-wrap gap-3 text-sm font-semibold">
        <Link href={`/${locale}/account/settings`}>
          {(await getTranslations("Settings"))("title")}
        </Link>
        <Link href={`/${locale}/admin/business`}>
          {(await getTranslations("Business"))("adminTitle")}
        </Link>
        <Link href={`/${locale}/admin/hotels`}>Hotels</Link>
        <Link href={`/${locale}/admin/attractions`}>Attractions</Link>
        <Link href={`/${locale}/admin/bookings`}>Bookings</Link>
        <Link href={`/${locale}/admin/availability`}>Availability</Link>
        <Link href={`/${locale}/admin/inquiries`}>Inquiries</Link>
      </nav>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {cards.map(([label, count]) => (
          <section className="bg-surface rounded-lg border p-5" key={String(label)}>
            <h2 className="text-muted-foreground text-sm font-medium">{label}</h2>
            <p className="text-primary mt-2 text-3xl font-semibold">{count}</p>
          </section>
        ))}
      </div>
      <section className="mt-8">
        <h2 className="text-2xl font-semibold">Popular hotels</h2>
        {overview.popular.length ? (
          <ol className="mt-3 grid gap-2">
            {overview.popular.map((hotel) => (
              <li
                className="bg-surface flex justify-between rounded-md border px-4 py-3"
                key={hotel.id}
              >
                <span>{hotel.title}</span>
                <span>{hotel.count} stays</span>
              </li>
            ))}
          </ol>
        ) : (
          <div className="mt-3">
            <EmptyState
              title="No booking history yet"
              description="Popular hotels will appear after confirmed stays are recorded."
            />
          </div>
        )}
      </section>
    </section>
  );
}
