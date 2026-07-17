"use client";
import { useTranslations } from "next-intl";
export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations("States");
  const common = useTranslations("Common");
  return (
    <section className="shell section-space">
      <div className="bg-surface max-w-lg rounded-lg border p-6">
        <h1 className="text-2xl font-semibold">{t("errorTitle")}</h1>
        <p className="text-muted-foreground mt-3">{t("errorDescription")}</p>
        <button
          className="bg-primary text-primary-foreground mt-5 min-h-11 rounded-md px-4 font-semibold"
          onClick={reset}
          type="button"
        >
          {common("retry")}
        </button>
      </div>
    </section>
  );
}
