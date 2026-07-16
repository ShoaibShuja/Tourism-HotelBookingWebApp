import { getTranslations } from "next-intl/server";

export default async function ContactPage() {
  const t = await getTranslations("Placeholders");
  return <section className="shell py-16"><h1 className="text-3xl font-semibold">{t("contact")}</h1><p className="mt-3 text-muted-foreground">{t("comingSoon")}</p></section>;
}
