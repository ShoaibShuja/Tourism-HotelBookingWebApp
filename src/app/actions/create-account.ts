"use server";

import { createClient } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdministrator } from "@/lib/auth/require-user";
import { routing } from "@/i18n/routing";

const inputSchema = z.object({
  email: z.email().max(254),
  password: z.string().min(8).max(72),
  name: z.string().trim().min(1).max(120),
  type: z.enum(["regular", "business"]),
});

export async function createAccount(locale: unknown, form: FormData) {
  const l = z.enum(routing.locales).parse(locale);
  const { supabase } = await requireAdministrator(l);
  const parsed = inputSchema.safeParse({
    email: form.get("email"),
    password: form.get("password"),
    name: form.get("name"),
    type: form.get("type"),
  });
  const path = `/${l}/account/settings`;
  if (!parsed.success) redirect(`${path}?accountResult=invalid`);
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secret = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !secret) redirect(`${path}?accountResult=unavailable`);
  const admin = createClient(url, secret, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await admin.auth.admin.createUser({
    email: parsed.data.email,
    password: parsed.data.password,
    email_confirm: true,
    user_metadata: { display_name: parsed.data.name, preferred_locale: l },
  });
  if (error || !data.user) redirect(`${path}?accountResult=failed`);
  if (parsed.data.type === "business") {
    const { error: grantError } = await supabase.rpc("grant_new_business_account", {
      p_user_id: data.user.id,
    });
    if (grantError) {
      const { error: cleanupError } = await admin.auth.admin.deleteUser(data.user.id);
      redirect(`${path}?accountResult=${cleanupError ? "partial" : "failed"}`);
    }
  }
  redirect(`${path}?accountResult=created`);
}
