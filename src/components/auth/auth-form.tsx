"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Labels = {
  email: string;
  password: string;
  showPassword: string;
  hidePassword: string;
  submit: string;
  phone: string;
  phoneSubmit: string;
  otp: string;
  verify: string;
  reset: string;
  resetSent: string;
  error: string;
};

export function AuthForm({
  mode,
  locale,
  labels,
  phoneEnabled = false,
  nextPath = `/${locale}/account`,
}: {
  mode: "sign-in" | "sign-up";
  locale: "en" | "fa" | "ps";
  labels: Labels;
  phoneEnabled?: boolean;
  nextPath?: string;
}) {
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [message, setMessage] = useState<string>();
  const [phone, setPhone] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [pending, setPending] = useState(false);
  async function emailSubmit(formData: FormData) {
    setPending(true);
    setMessage(undefined);
    const email = String(formData.get("email") ?? "");
    const password = String(formData.get("password") ?? "");
    const client = createClient();
    const result =
      mode === "sign-up"
        ? await client.auth.signUp({
            email,
            password,
            options: {
              emailRedirectTo: `${window.location.origin}/auth/callback?${new URLSearchParams({ next: nextPath })}`,
            },
          })
        : await client.auth.signInWithPassword({ email, password });
    setPending(false);
    setMessage(result.error ? labels.error : mode === "sign-up" ? labels.resetSent : "");
    if (!result.error && (mode === "sign-in" || result.data.session))
      window.location.assign(nextPath);
  }
  async function phoneSubmit(formData: FormData) {
    setPending(true);
    setMessage(undefined);
    const client = createClient();
    if (!otpSent) {
      const result = await client.auth.signInWithOtp({ phone });
      setPending(false);
      setOtpSent(!result.error);
      setMessage(result.error ? labels.error : labels.resetSent);
      return;
    }
    const result = await client.auth.verifyOtp({
      phone,
      token: String(formData.get("otp") ?? ""),
      type: "sms",
    });
    setPending(false);
    setMessage(result.error ? labels.error : "");
    if (!result.error) window.location.assign(nextPath);
  }
  async function reset() {
    const email = window.prompt(labels.email);
    if (!email) return;
    const result = await createClient().auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/callback?next=/${locale}/auth/reset-password`,
    });
    setMessage(result.error ? labels.error : labels.resetSent);
  }
  return (
    <div className="grid gap-6">
      <form action={emailSubmit} className="grid gap-4">
        <label className="grid gap-1.5">
          <span className="font-medium">{labels.email}</span>
          <input
            className="bg-background min-h-11 rounded-md border px-3 py-2"
            name="email"
            required
            type="email"
          />
        </label>
        <div className="grid gap-1.5">
          <label className="font-medium" htmlFor="auth-password">
            {labels.password}
          </label>
          <div className="relative">
            <input
              className="bg-background min-h-11 w-full rounded-md border px-3 py-2 pe-12"
              id="auth-password"
              minLength={8}
              name="password"
              required
              type={passwordVisible ? "text" : "password"}
            />
            {mode === "sign-in" ? (
              <button
                aria-label={passwordVisible ? labels.hidePassword : labels.showPassword}
                className="text-muted-foreground focus-visible:outline-primary absolute inset-y-0 end-0 flex min-h-11 min-w-11 items-center justify-center rounded-md focus-visible:outline-2 focus-visible:outline-offset-2"
                onClick={() => setPasswordVisible((visible) => !visible)}
                type="button"
              >
                {passwordVisible ? (
                  <EyeOff aria-hidden="true" size={20} />
                ) : (
                  <Eye aria-hidden="true" size={20} />
                )}
              </button>
            ) : null}
          </div>
        </div>
        <button
          className="bg-primary text-primary-foreground min-h-11 rounded-md px-4 font-semibold disabled:opacity-60"
          disabled={pending}
          type="submit"
        >
          {labels.submit}
        </button>
      </form>
      <button
        className="text-primary text-sm font-medium underline"
        onClick={reset}
        type="button"
      >
        {labels.reset}
      </button>
      {phoneEnabled ? (
        <form action={phoneSubmit} className="grid gap-3 border-t pt-5">
          <label className="grid gap-1.5">
            <span className="font-medium">{labels.phone}</span>
            <input
              className="bg-background min-h-11 rounded-md border px-3 py-2"
              onChange={(event) => setPhone(event.target.value)}
              required
              type="tel"
              value={phone}
            />
          </label>
          {otpSent ? (
            <label className="grid gap-1.5">
              <span className="font-medium">{labels.otp}</span>
              <input
                className="bg-background min-h-11 rounded-md border px-3 py-2"
                inputMode="numeric"
                name="otp"
                required
              />
            </label>
          ) : null}
          <button
            className="min-h-11 rounded-md border px-4 font-semibold disabled:opacity-60"
            disabled={pending}
            type="submit"
          >
            {otpSent ? labels.verify : labels.phoneSubmit}
          </button>
        </form>
      ) : null}
      {message ? (
        <p aria-live="polite" className="text-muted-foreground text-sm">
          {message}
        </p>
      ) : null}
    </div>
  );
}
