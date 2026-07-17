import { getTranslations, setRequestLocale } from "next-intl/server";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";

export default async function ResetPasswordPage({
  params,
}: {
  params: Promise<{ locale: "en" | "fa" | "ps" }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Auth");
  return (
    <section className="shell grid min-h-[60dvh] place-items-center py-12">
      <ResetPasswordForm
        labels={{ password: t("password"), submit: t("reset"), error: t("authError") }}
        locale={locale}
      />
    </section>
  );
}
