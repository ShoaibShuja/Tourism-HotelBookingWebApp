"use server";

import { revalidatePath } from "next/cache";
import { requireAdministrator } from "@/lib/auth/require-user";
import {
  availabilityBlockSchema,
  bookingTransitionSchema,
  inquirySchema,
  listingSchema,
} from "@/lib/admin/schema";

type Result =
  | { ok: true; id?: string }
  | { ok: false; code: "invalid" | "unauthorized" | "conflict" | "failed" };
const locales = ["en", "fa", "ps"] as const;
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

function imageType(bytes: Uint8Array): "image/jpeg" | "image/png" | "image/webp" | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff)
    return "image/jpeg";
  if (
    bytes.length >= 8 &&
    bytes
      .slice(0, 8)
      .every(
        (value, index) =>
          value === [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a][index],
      )
  )
    return "image/png";
  if (
    bytes.length >= 12 &&
    new TextDecoder().decode(bytes.slice(0, 4)) === "RIFF" &&
    new TextDecoder().decode(bytes.slice(8, 12)) === "WEBP"
  )
    return "image/webp";
  return null;
}

export async function saveListing(
  input: unknown,
  locale: "en" | "fa" | "ps",
): Promise<Result> {
  const parsed = listingSchema.safeParse(input);
  if (!parsed.success) return { ok: false, code: "invalid" };
  const data = parsed.data;
  const { supabase } = await requireAdministrator(locale);
  const base = {
    slug: data.slug,
    city_id: data.cityId,
    latitude: data.latitude ?? null,
    longitude: data.longitude ?? null,
  };
  let id = data.id;
  if (data.kind === "hotel") {
    const hotel = {
      ...base,
      star_rating: data.starRating!,
      base_price_afn: data.basePriceAfn!,
      max_guests: data.maxGuests!,
    };
    const result = id
      ? await supabase.from("hotels").update(hotel).eq("id", id).select("id").single()
      : await supabase.from("hotels").insert(hotel).select("id").single();
    if (result.error)
      return {
        ok: false,
        code: result.error.code === "42501" ? "unauthorized" : "failed",
      };
    id = result.data.id;
    const translations = locales.map((key) => ({
      hotel_id: id!,
      locale: key,
      title: data.title[key],
      summary: data.summary[key],
      description: data.description[key],
      category: data.category[key],
      address: data.address?.[key] ?? null,
    }));
    const tx = await supabase.from("hotel_translations").upsert(translations);
    if (tx.error) return { ok: false, code: "failed" };
    const deleted = await supabase.from("hotel_amenities").delete().eq("hotel_id", id);
    if (deleted.error) return { ok: false, code: "failed" };
    if (data.amenityIds.length) {
      const amenities = await supabase
        .from("hotel_amenities")
        .insert(data.amenityIds.map((amenity_id) => ({ hotel_id: id!, amenity_id })));
      if (amenities.error) return { ok: false, code: "failed" };
    }
  } else {
    const result = id
      ? await supabase.from("attractions").update(base).eq("id", id).select("id").single()
      : await supabase.from("attractions").insert(base).select("id").single();
    if (result.error)
      return {
        ok: false,
        code: result.error.code === "42501" ? "unauthorized" : "failed",
      };
    id = result.data.id;
    const tx = await supabase.from("attraction_translations").upsert(
      locales.map((key) => ({
        attraction_id: id!,
        locale: key,
        title: data.title[key],
        summary: data.summary[key],
        description: data.description[key],
        category: data.category[key],
      })),
    );
    if (tx.error) return { ok: false, code: "failed" };
  }
  revalidatePath(`/${locale}/admin`);
  return { ok: true, id };
}

export async function setListingActive(
  kind: "hotel" | "attraction",
  id: string,
  active: boolean,
  locale: "en" | "fa" | "ps",
): Promise<Result> {
  const { supabase } = await requireAdministrator(locale);
  const table = kind === "hotel" ? "hotels" : "attractions";
  if (active) {
    const { count, error } =
      kind === "hotel"
        ? await supabase
            .from("hotel_images")
            .select("id", { count: "exact", head: true })
            .eq("hotel_id", id)
        : await supabase
            .from("attraction_images")
            .select("id", { count: "exact", head: true })
            .eq("attraction_id", id);
    if (error) return { ok: false, code: "failed" };
    if (!count) return { ok: false, code: "invalid" };
  }
  const { error } = await supabase.from(table).update({ is_active: active }).eq("id", id);
  if (error)
    return { ok: false, code: error.code === "42501" ? "unauthorized" : "failed" };
  revalidatePath(`/${locale}/admin`);
  revalidatePath(`/${locale}/${kind === "hotel" ? "hotels" : "attractions"}`);
  return { ok: true };
}

export async function transitionBooking(
  input: unknown,
  locale: "en" | "fa" | "ps",
): Promise<Result> {
  const parsed = bookingTransitionSchema.safeParse(input);
  if (!parsed.success) return { ok: false, code: "invalid" };
  const { supabase } = await requireAdministrator(locale);
  const { bookingId, action, reason } = parsed.data;
  const result =
    action === "confirm"
      ? await supabase.rpc("confirm_booking", { p_booking_id: bookingId })
      : action === "reject"
        ? await supabase.rpc("reject_booking", {
            p_booking_id: bookingId,
            p_reason: reason ?? null,
          })
        : await supabase.rpc("complete_booking", { p_booking_id: bookingId });
  if (result.error)
    return {
      ok: false,
      code:
        result.error.code === "23P01"
          ? "conflict"
          : result.error.code === "42501"
            ? "unauthorized"
            : result.error.code === "22023"
              ? "invalid"
              : "failed",
    };
  revalidatePath(`/${locale}/admin/bookings`);
  return { ok: true };
}

export async function saveAvailabilityBlock(
  input: unknown,
  locale: "en" | "fa" | "ps",
): Promise<Result> {
  const parsed = availabilityBlockSchema.safeParse(input);
  if (!parsed.success) return { ok: false, code: "invalid" };
  const { supabase, user } = await requireAdministrator(locale);
  const { error } = await supabase.from("availability_blocks").insert({
    hotel_id: parsed.data.hotelId,
    check_in: parsed.data.checkIn,
    check_out: parsed.data.checkOut,
    note: parsed.data.note || null,
    created_by: user.id,
  });
  if (error)
    return {
      ok: false,
      code:
        error.code === "23P01"
          ? "conflict"
          : error.code === "42501"
            ? "unauthorized"
            : "failed",
    };
  revalidatePath(`/${locale}/admin/availability`);
  return { ok: true };
}

export async function updateInquiry(
  input: unknown,
  locale: "en" | "fa" | "ps",
): Promise<Result> {
  const parsed = inquirySchema.safeParse(input);
  if (!parsed.success) return { ok: false, code: "invalid" };
  const { supabase } = await requireAdministrator(locale);
  const { error } = await supabase
    .from("contact_inquiries")
    .update({ status: parsed.data.status, admin_note: parsed.data.note || null })
    .eq("id", parsed.data.id);
  return error
    ? { ok: false, code: error.code === "42501" ? "unauthorized" : "failed" }
    : { ok: true };
}

export async function registerListingImage(
  input: {
    kind: "hotel" | "attraction";
    listingId: string;
    path: string;
    alt: { en: string; fa: string; ps: string };
    order: number;
    cover: boolean;
  },
  locale: "en" | "fa" | "ps",
): Promise<Result> {
  const { supabase } = await requireAdministrator(locale);
  if (
    !input.listingId ||
    !input.path.startsWith(`${input.kind}s/${input.listingId}/`) ||
    !Object.values(input.alt).every((value) => value.trim())
  )
    return { ok: false, code: "invalid" };
  const image = {
    storage_path: input.path,
    alt_en: input.alt.en.trim(),
    alt_fa: input.alt.fa.trim(),
    alt_ps: input.alt.ps.trim(),
    display_order: input.order,
    is_cover: input.cover,
  };
  if (input.kind === "hotel") {
    if (input.cover) {
      const clear = await supabase
        .from("hotel_images")
        .update({ is_cover: false })
        .eq("hotel_id", input.listingId);
      if (clear.error) return { ok: false, code: "failed" };
    }
    const { error } = await supabase
      .from("hotel_images")
      .insert({ ...image, hotel_id: input.listingId });
    return error
      ? { ok: false, code: error.code === "42501" ? "unauthorized" : "failed" }
      : { ok: true };
  }
  if (input.cover) {
    const clear = await supabase
      .from("attraction_images")
      .update({ is_cover: false })
      .eq("attraction_id", input.listingId);
    if (clear.error) return { ok: false, code: "failed" };
  }
  const { error } = await supabase
    .from("attraction_images")
    .insert({ ...image, attraction_id: input.listingId });
  return error
    ? { ok: false, code: error.code === "42501" ? "unauthorized" : "failed" }
    : { ok: true };
}

export async function uploadListingImage(
  formData: FormData,
  locale: "en" | "fa" | "ps",
): Promise<Result> {
  const kind = formData.get("kind");
  const listingId = formData.get("listingId");
  const file = formData.get("file");
  const alt = {
    en: String(formData.get("altEn") ?? "").trim(),
    fa: String(formData.get("altFa") ?? "").trim(),
    ps: String(formData.get("altPs") ?? "").trim(),
  };
  if (
    (kind !== "hotel" && kind !== "attraction") ||
    typeof listingId !== "string" ||
    !/^[0-9a-f-]{36}$/i.test(listingId) ||
    !(file instanceof File) ||
    !alt.en ||
    !alt.fa ||
    !alt.ps ||
    file.size < 1 ||
    file.size > MAX_IMAGE_BYTES
  )
    return { ok: false, code: "invalid" };
  const bytes = new Uint8Array(await file.arrayBuffer());
  const contentType = imageType(bytes);
  if (!contentType) return { ok: false, code: "invalid" };
  const { supabase } = await requireAdministrator(locale);
  const bucket = kind === "hotel" ? "hotel-images" : "attraction-images";
  const extension =
    contentType === "image/jpeg" ? "jpg" : contentType === "image/png" ? "png" : "webp";
  const path = `${kind}s/${listingId}/${crypto.randomUUID()}.${extension}`;
  const uploaded = await supabase.storage
    .from(bucket)
    .upload(path, bytes, { contentType, upsert: false });
  if (uploaded.error)
    return {
      ok: false,
      code: uploaded.error.name === "AuthApiError" ? "unauthorized" : "failed",
    };
  const registered = await registerListingImage(
    { kind, listingId, path, alt, order: 0, cover: true },
    locale,
  );
  if (!registered.ok) await supabase.storage.from(bucket).remove([path]);
  revalidatePath(
    `/${locale}/admin/${kind === "hotel" ? "hotels" : "attractions"}/${listingId}`,
  );
  return registered;
}

export async function removeListingImage(
  kind: "hotel" | "attraction",
  id: string,
  path: string,
  locale: "en" | "fa" | "ps",
): Promise<Result> {
  const { supabase } = await requireAdministrator(locale);
  const table = kind === "hotel" ? "hotel_images" : "attraction_images";
  const bucket = kind === "hotel" ? "hotel-images" : "attraction-images";
  const { error } = await supabase
    .from(table)
    .delete()
    .eq("id", id)
    .eq("storage_path", path);
  if (error)
    return { ok: false, code: error.code === "42501" ? "unauthorized" : "failed" };
  const storage = await supabase.storage.from(bucket).remove([path]);
  return storage.error ? { ok: false, code: "failed" } : { ok: true };
}
