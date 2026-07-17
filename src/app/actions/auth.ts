"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { profileSchema } from "@/lib/booking/schema";
import { createClient } from "@/lib/supabase/server";

export async function updateProfile(input: unknown) {
  const values = profileSchema.safeParse(input);
  if (!values.success) return { error: "invalid_profile" as const };
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "unauthorized" as const };
  const { error } = await supabase
    .from("profiles")
    .update({
      display_name: values.data.displayName,
      preferred_locale: values.data.preferredLocale,
    })
    .eq("id", user.id);
  if (error) return { error: "update_failed" as const };
  revalidatePath("/");
  return { error: null };
}

export async function signOut(locale: "en" | "fa" | "ps") {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect(`/${locale}`);
}
