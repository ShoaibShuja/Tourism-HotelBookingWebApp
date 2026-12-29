import Link from "next/link";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { safeReturnPath } from "@/lib/auth/return-path";
import { AuthForm } from "@/components/auth/auth-form";
export default async function SignInPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: "en" | "fa" | "ps" }>;
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const [{ locale }, { next }] = await Promise.all([params, searchParams]);
  setRequestLocale(locale);
  const t = await getTranslations("Auth");
  const nextPath = safeReturnPath(next, `/${locale}/account`, locale);
  return (
    <section className="shell grid min-h-[60dvh] place-items-center py-12">
      <div className="bg-surface w-full max-w-md rounded-lg border p-6 sm:p-8">
        <h1 className="text-3xl font-semibold tracking-tight">{t("signInTitle")}</h1>
        <p className="text-muted-foreground mt-2">{t("description")}</p>
        <div className="mt-5">
          <AuthForm
            labels={{
              email: t("email"),
              password: t("password"),
              showPassword: t("showPassword"),
              hidePassword: t("hidePassword"),
              submit: t("continue"),
              phone: t("phone"),
              phoneSubmit: t("phoneSubmit"),
              otp: t("otp"),
              verify: t("verify"),
              reset: t("reset"),
              resetSent: t("resetSent"),
              error: t("authError"),
            }}
            locale={locale}
            mode="sign-in"
            nextPath={nextPath}
            phoneEnabled={process.env.NEXT_PUBLIC_PHONE_AUTH_ENABLED === "true"}
          />
        </div>
        <p className="text-muted-foreground mt-5 text-sm">
          {t("newHere")}{" "}
          <Link
            className="text-primary font-semibold underline"
            href={`/${locale}/auth/sign-up?${new URLSearchParams({ next: nextPath })}`}
          >
            {t("createAccount")}
          </Link>
        </p>
      </div>
    </section>
  );
}
