import { getTranslations, setRequestLocale } from "next-intl/server";
import { ContactForm } from "@/components/trust/contact-form";
import type { AppLocale } from "@/i18n/routing";

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: AppLocale }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Contact");
  return (
    <section className="shell section-space">
      <div className="grid gap-8 lg:grid-cols-[.8fr_1.2fr]">
        <div>
          <p className="eyebrow">{t("title")}</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight">{t("title")}</h1>
          <p className="prose-width text-muted-foreground mt-4 text-lg">
            {t("description")}
          </p>
        </div>
        <div className="bg-surface rounded-lg border p-5 sm:p-7">
          <ContactForm
            labels={{
              name: t("name"),
              email: t("email"),
              message: t("message"),
              send: t("send"),
              success: t("success"),
              failed: t("failed"),
              rateLimited: t("rateLimited"),
            }}
          />
        </div>
      </div>
    </section>
  );
}
