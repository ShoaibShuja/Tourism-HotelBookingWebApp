"use server";

import { z } from "zod";
import { refresh, revalidatePath } from "next/cache";
import { requireAdministrator } from "@/lib/auth/require-user";
import {
  availabilityBlockSchema,
  bookingTransitionSchema,
  inquirySchema,
  hotelImageSchema,
  imageAltSchema,
  listingSchema,
} from "@/lib/admin/schema";

type Result =
  | { ok: true; id?: string }
  | { ok: false; code: "invalid" | "unauthorized" | "conflict" | "failed" };
const locales = ["en", "fa", "ps"] as const;
const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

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
    const result = await supabase.rpc("save_hotel", {
      p_id: id ?? null,
      p_listing: {
        ...base,
        star_rating: data.starRating,
        base_price_afn: data.basePriceAfn,
        max_guests: data.maxGuests,
      },
      p_translations: locales.map((key) => ({
        locale: key,
        title: data.title[key],
        summary: data.summary[key],
        description: data.description[key],
        category: data.category[key],
        address: data.address?.[key] || null,
      })),
      p_amenities: data.amenityIds,
    });
    if (result.error) return failure(result.error.code);
    id = result.data;
    refreshHotels();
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
  if (!z.uuid().safeParse(id).success || !z.boolean().safeParse(active).success)
    return { ok: false, code: "invalid" };
  const { supabase } = await requireAdministrator(locale);
  if (kind === "hotel") {
    const { error } = await supabase.rpc("set_hotel_published", {
      p_hotel_id: id,
      p_active: active,
    });
    if (error) return failure(error.code);
    refreshHotels();
    return { ok: true };
  }
  if (kind !== "attraction") return { ok: false, code: "invalid" };
  if (active) {
    const { count, error } = await supabase
      .from("attraction_images")
      .select("id", { count: "exact", head: true })
      .eq("attraction_id", id);
    if (error) return { ok: false, code: "failed" };
    if (!count) return { ok: false, code: "invalid" };
  }
  const { error } = await supabase
    .from("attractions")
    .update({ is_active: active })
    .eq("id", id);
  if (error)
    return { ok: false, code: error.code === "42501" ? "unauthorized" : "failed" };
  revalidatePath(`/${locale}/admin`);
  revalidatePath(`/${locale}/attractions`);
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
  revalidatePath("/[locale]/admin/bookings", "layout");
  revalidatePath("/[locale]/account", "layout");
  refreshHotels();
  return { ok: true };
}

export async function saveAvailabilityBlock(
  input: unknown,
  locale: "en" | "fa" | "ps",
): Promise<Result> {
  const parsed = availabilityBlockSchema.safeParse(input);
  if (!parsed.success) return { ok: false, code: "invalid" };
  const { supabase, user } = await requireAdministrator(locale);
  const values = {
    hotel_id: parsed.data.hotelId,
    check_in: parsed.data.checkIn,
    check_out: parsed.data.checkOut,
    note: parsed.data.note || null,
  };
  const query = parsed.data.id
    ? supabase.from("availability_blocks").update(values).eq("id", parsed.data.id)
    : supabase.from("availability_blocks").insert({ ...values, created_by: user.id });
  const { error } = await query.select("id").single();
  if (error) return failure(error.code);
  refreshHotels();
  return { ok: true };
}

export async function deleteAvailabilityBlock(
  id: unknown,
  locale: "en" | "fa" | "ps",
): Promise<Result> {
  const parsed = z.uuid().safeParse(id);
  if (!parsed.success) return { ok: false, code: "invalid" };
  const { supabase } = await requireAdministrator(locale);
  const { error } = await supabase
    .from("availability_blocks")
    .delete()
    .eq("id", parsed.data)
    .select("id")
    .single();
  if (error) return failure(error.code);
  refreshHotels();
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

async function registerListingImage(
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
    const { error } = await supabase.rpc("save_hotel_image", {
      p_hotel_id: input.listingId,
      p_image_id: null,
      p_metadata: image,
    });
    return error ? failure(error.code) : { ok: true };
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
    !z.uuid().safeParse(listingId).success ||
    !(file instanceof File) ||
    !imageAltSchema.safeParse(alt).success ||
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
    { kind, listingId, path, alt, order: 0, cover: kind === "attraction" },
    locale,
  );
  if (!registered.ok) await supabase.storage.from(bucket).remove([path]);
  if (kind === "hotel") refreshHotels();
  revalidatePath(
    `/${locale}/admin/${kind === "hotel" ? "hotels" : "attractions"}/${listingId}`,
  );
  return registered;
}

export async function updateHotelImage(
  input: unknown,
  locale: "en" | "fa" | "ps",
): Promise<Result> {
  const parsed = hotelImageSchema.safeParse(input);
  if (!parsed.success) return { ok: false, code: "invalid" };
  const { hotelId, imageId, alt, order, cover } = parsed.data;
  const { supabase } = await requireAdministrator(locale);
  const { error } = await supabase.rpc("save_hotel_image", {
    p_hotel_id: hotelId,
    p_image_id: imageId,
    p_metadata: {
      alt_en: alt.en,
      alt_fa: alt.fa,
      alt_ps: alt.ps,
      display_order: order,
      is_cover: cover,
    },
  });
  if (error) return failure(error.code);
  refreshHotels();
  return { ok: true };
}

export async function removeHotelImage(
  hotelId: unknown,
  imageId: unknown,
  locale: "en" | "fa" | "ps",
): Promise<Result> {
  const parsed = z
    .object({ hotelId: z.uuid(), imageId: z.uuid() })
    .safeParse({ hotelId, imageId });
  if (!parsed.success) return { ok: false, code: "invalid" };
  const { supabase } = await requireAdministrator(locale);
  const { data, error } = await supabase.rpc("delete_hotel_image", {
    p_hotel_id: parsed.data.hotelId,
    p_image_id: parsed.data.imageId,
  });
  if (error) return failure(error.code);
  const storage = await supabase.storage.from("hotel-images").remove([data]);
  refreshHotels();
  return storage.error ? { ok: false, code: "failed" } : { ok: true };
}

function failure(code: string | undefined): Result {
  return {
    ok: false,
    code:
      code === "42501"
        ? "unauthorized"
        : code === "23P01" || code === "23505"
          ? "conflict"
          : code === "22023" || code === "23503"
            ? "invalid"
            : "failed",
  };
}

function refreshHotels() {
  revalidatePath("/[locale]/hotels", "layout");
  revalidatePath("/[locale]/admin", "layout");
  refresh();
}
