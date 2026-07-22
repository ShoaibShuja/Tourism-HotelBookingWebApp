"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { routing } from "@/i18n/routing";
import { profileSchema } from "@/lib/booking/schema";
import { createClient } from "@/lib/supabase/server";

const localeSchema = z.enum(routing.locales);

export type SignOutState = { error: "sign_out_failed" | null };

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

export async function signOut(locale: unknown) {
  const parsedLocale = localeSchema.safeParse(locale);
  if (!parsedLocale.success) throw new Error("Invalid sign-out request.");
  const supabase = await createClient();
  const { error } = await supabase.auth.signOut();
  if (error) throw new Error("Unable to sign out.");
  redirect(`/${parsedLocale.data}`);
}

export async function signOutFromNavigation(
  locale: unknown,
  state: SignOutState,
): Promise<SignOutState> {
  void state;
  const parsedLocale = localeSchema.safeParse(locale);
  if (!parsedLocale.success) return { error: "sign_out_failed" };

  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.signOut();
    if (error) return { error: "sign_out_failed" };
  } catch {
    return { error: "sign_out_failed" };
  }

  redirect(`/${parsedLocale.data}`);
}
