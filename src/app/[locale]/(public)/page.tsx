import { getTranslations, setRequestLocale } from "next-intl/server";

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Home");

  return (
    <section className="shell grid gap-6 py-20 sm:py-28">
      <p className="text-sm font-semibold tracking-[0.16em] text-primary uppercase">{t("eyebrow")}</p>
      <h1 className="max-w-3xl text-4xl font-semibold tracking-tight sm:text-6xl">{t("title")}</h1>
      <p className="max-w-2xl text-lg leading-8 text-muted-foreground">{t("description")}</p>
    </section>
  );
}
