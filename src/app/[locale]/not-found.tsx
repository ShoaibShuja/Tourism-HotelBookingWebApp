import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
export default async function NotFound() {
  const [t, common, locale] = await Promise.all([
    getTranslations("States"),
    getTranslations("Common"),
    getLocale(),
  ]);
  return (
    <section className="shell section-space">
      <div className="bg-surface max-w-lg rounded-lg border p-6">
        <h1 className="text-2xl font-semibold">{t("notFoundTitle")}</h1>
        <p className="text-muted-foreground mt-3">{t("notFoundDescription")}</p>
        <Link
          className="bg-primary text-primary-foreground mt-5 inline-flex min-h-11 items-center rounded-md px-4 font-semibold"
          href={`/${locale}`}
        >
          {common("returnHome")}
        </Link>
      </div>
    </section>
  );
}
