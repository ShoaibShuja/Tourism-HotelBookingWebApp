"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export function ResetPasswordForm({ locale, labels }: { locale: "en" | "fa" | "ps"; labels: { password: string; submit: string; error: string } }) {
  const [error, setError] = useState<string>(); const router = useRouter();
  async function submit(formData: FormData) { const password = String(formData.get("password") ?? ""); if (password.length < 8) { setError(labels.error); return; } const { error: updateError } = await createClient().auth.updateUser({ password }); if (updateError) { setError(labels.error); return; } router.push(`/${locale}/account`); }
  return <form action={submit} className="grid w-full max-w-md gap-4 rounded-lg border bg-surface p-6"><h1 className="text-3xl font-semibold">{labels.submit}</h1><label className="grid gap-1.5"><span className="font-medium">{labels.password}</span><input className="min-h-11 rounded-md border bg-background px-3 py-2" minLength={8} name="password" required type="password" /></label><button className="min-h-11 rounded-md bg-primary px-4 font-semibold text-primary-foreground" type="submit">{labels.submit}</button>{error ? <p aria-live="polite" className="text-sm text-destructive">{error}</p> : null}</form>;
}
