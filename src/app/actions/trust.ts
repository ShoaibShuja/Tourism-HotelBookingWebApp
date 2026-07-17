"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { favoriteSchema, inquirySchema, reviewSchema } from "@/lib/trust/schema";

type Result =
  | { ok: true }
  | {
      ok: false;
      code: "invalid" | "unauthorized" | "duplicate" | "rate_limited" | "failed";
    };

export async function setFavorite(input: unknown, locale: string): Promise<Result> {
  const parsed = favoriteSchema.safeParse(input);
  if (!parsed.success) return { ok: false, code: "invalid" };
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, code: "unauthorized" };
  const { error } = await supabase.rpc("set_favorite", {
    p_kind: parsed.data.kind,
    p_listing_id: parsed.data.listingId,
    p_is_favorite: parsed.data.isFavorite,
  });
  if (error)
    return {
      ok: false,
      code:
        error.code === "42501"
          ? "unauthorized"
          : error.code === "22023"
            ? "invalid"
            : "failed",
    };
  revalidatePath(`/${locale}/account/favorites`);
  revalidatePath(`/${locale}/${parsed.data.kind === "hotel" ? "hotels" : "attractions"}`);
  return { ok: true };
}

export async function createReview(input: unknown, locale: string): Promise<Result> {
  const parsed = reviewSchema.safeParse(input);
  if (!parsed.success) return { ok: false, code: "invalid" };
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, code: "unauthorized" };
  const { data, error } = await supabase.rpc("create_completed_stay_review", {
    p_booking_id: parsed.data.bookingId,
    p_rating: parsed.data.rating,
    p_title: parsed.data.title,
    p_body: parsed.data.body,
  });
  if (error)
    return {
      ok: false,
      code:
        error.code === "23505"
          ? "duplicate"
          : error.code === "42501"
            ? "unauthorized"
            : error.code === "22023"
              ? "invalid"
              : "failed",
    };
  revalidatePath(`/${locale}/hotels`);
  revalidatePath(`/${locale}/hotels/${data.hotel_id}`);
  revalidatePath(`/${locale}/account`);
  return { ok: true };
}

export async function createInquiry(input: unknown): Promise<Result> {
  const parsed = inquirySchema.safeParse(input);
  if (!parsed.success) return { ok: false, code: "invalid" };
  const supabase = await createClient();
  const { error } = await supabase.rpc("create_contact_inquiry", {
    p_name: parsed.data.name,
    p_email: parsed.data.email,
    p_message: parsed.data.message,
    p_honeypot: parsed.data.website || null,
  });
  if (error)
    return {
      ok: false,
      code:
        error.code === "42901"
          ? "rate_limited"
          : error.code === "22023"
            ? "invalid"
            : "failed",
    };
  return { ok: true };
}
