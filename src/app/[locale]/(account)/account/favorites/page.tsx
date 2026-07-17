import Link from "next/link";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { requireUser } from "@/lib/auth/require-user";
import type { AppLocale } from "@/i18n/routing";

export const dynamic = "force-dynamic";

export default async function FavoritesPage({
  params,
}: {
  params: Promise<{ locale: AppLocale }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, favoritesText, { supabase, user }] = await Promise.all([
    getTranslations("Account"),
    getTranslations("Favorites"),
    requireUser(locale),
  ]);
  const { data: favorites, error } = await supabase
    .from("favorites")
    .select("hotel_id, attraction_id")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });
  if (error) throw error;
  const hotelIds = favorites.flatMap((item) => (item.hotel_id ? [item.hotel_id] : []));
  const attractionIds = favorites.flatMap((item) =>
    item.attraction_id ? [item.attraction_id] : [],
  );
  const [hotels, attractions, hotelTranslations, attractionTranslations] =
    await Promise.all([
      hotelIds.length
        ? supabase.from("hotels").select("id, slug").in("id", hotelIds)
        : Promise.resolve({ data: [], error: null }),
      attractionIds.length
        ? supabase.from("attractions").select("id, slug").in("id", attractionIds)
        : Promise.resolve({ data: [], error: null }),
      hotelIds.length
        ? supabase
            .from("hotel_translations")
            .select("hotel_id, title")
            .eq("locale", locale)
            .in("hotel_id", hotelIds)
        : Promise.resolve({ data: [], error: null }),
      attractionIds.length
        ? supabase
            .from("attraction_translations")
            .select("attraction_id, title")
            .eq("locale", locale)
            .in("attraction_id", attractionIds)
        : Promise.resolve({ data: [], error: null }),
    ]);
  if (
    hotels.error ||
    attractions.error ||
    hotelTranslations.error ||
    attractionTranslations.error
  )
    throw (
      hotels.error ??
      attractions.error ??
      hotelTranslations.error ??
      attractionTranslations.error
    );
  const entries = [
    ...hotels.data.map((item) => ({
      ...item,
      kind: "hotels",
      title: hotelTranslations.data.find(
        (translation) => translation.hotel_id === item.id,
      )?.title,
    })),
    ...attractions.data.map((item) => ({
      ...item,
      kind: "attractions",
      title: attractionTranslations.data.find(
        (translation) => translation.attraction_id === item.id,
      )?.title,
    })),
  ];
  return (
    <section className="shell section-space">
      <p className="eyebrow">{favoritesText("title")}</p>
      <h1 className="mt-2 text-4xl font-semibold tracking-tight">
        {favoritesText("title")}
      </h1>
      {entries.length ? (
        <ul className="mt-8 grid gap-3 sm:grid-cols-2">
          {entries.map((entry) => (
            <li className="bg-surface rounded-lg border p-4" key={entry.id}>
              <Link
                className="font-semibold hover:underline"
                href={`/${locale}/${entry.kind}/${entry.slug}`}
              >
                {entry.title ?? t("hotelUnavailable")}
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-muted-foreground mt-6">{favoritesText("empty")}</p>
      )}
    </section>
  );
}
