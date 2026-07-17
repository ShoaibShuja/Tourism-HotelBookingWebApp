import "server-only";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function requireUser(locale: "en" | "fa" | "ps") {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect(`/${locale}/auth/sign-in`);
  return { supabase, user };
}

export async function requireAdministrator(locale: "en" | "fa" | "ps") {
  const { supabase, user } = await requireUser(locale);
  const { data, error } = await supabase
    .from("administrator_users")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();
  if (error || !data) redirect(`/${locale}/account`);
  return { supabase, user };
}
