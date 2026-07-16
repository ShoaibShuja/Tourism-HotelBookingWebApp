import { getTranslations } from "next-intl/server";

export async function SiteFooter() {
  const t = await getTranslations("Footer");

  return <footer className="border-t border-border py-6 text-center text-sm text-muted-foreground">{t("notice")}</footer>;
}
