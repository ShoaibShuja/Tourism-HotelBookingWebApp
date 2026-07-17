"use server";

import { revalidatePath } from "next/cache";
import { bookingRequestSchema } from "@/lib/booking/schema";
import { kabulToday } from "@/lib/booking/dates";
import { createClient } from "@/lib/supabase/server";

export type BookingActionResult =
  | { status: "success"; bookingId: string }
  | {
      status: "error";
      code: "invalid" | "past" | "unavailable" | "unauthorized" | "failed";
    };

export async function createBookingRequest(input: unknown): Promise<BookingActionResult> {
  const parsed = bookingRequestSchema.safeParse(input);
  if (!parsed.success) return { status: "error", code: "invalid" };
  if (parsed.data.checkIn < kabulToday()) return { status: "error", code: "past" };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { status: "error", code: "unauthorized" };

  const { data, error } = await supabase.rpc("create_booking_request", {
    p_hotel_id: parsed.data.hotelId,
    p_check_in: parsed.data.checkIn,
    p_check_out: parsed.data.checkOut,
    p_guest_count: parsed.data.guestCount,
    p_guest_name: parsed.data.guestName,
    p_contact_email: parsed.data.contactEmail,
    p_contact_phone: parsed.data.contactPhone || null,
    p_request_token: parsed.data.requestToken,
  });
  if (error) {
    if (error.code === "23P01") return { status: "error", code: "unavailable" };
    if (error.code === "42501") return { status: "error", code: "unauthorized" };
    if (error.code === "22023") return { status: "error", code: "invalid" };
    return { status: "error", code: "failed" };
  }
  revalidatePath("/", "layout");
  return { status: "success", bookingId: data.id };
}
