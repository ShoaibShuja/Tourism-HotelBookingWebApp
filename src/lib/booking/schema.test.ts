import { describe, expect, it } from "vitest";
import { bookingRequestSchema, profileSchema } from "@/lib/booking/schema";

const request = {
  hotelId: "ccaa8f47-bd75-4315-8ef7-eb2f6fa0a477",
  checkIn: "2026-08-10",
  checkOut: "2026-08-13",
  guestCount: 2,
  guestName: "Amina Rahimi",
  contactEmail: "amina@example.com",
  contactPhone: "",
  requestToken: "e67f31e7-7133-4d89-895e-01b117d2af7e",
};

describe("booking request validation", () => {
  it("accepts date-only requests with an end after the start", () => {
    expect(bookingRequestSchema.safeParse(request).success).toBe(true);
  });

  it("rejects an invalid or reversed date range", () => {
    expect(
      bookingRequestSchema.safeParse({
        ...request,
        checkIn: "2026-08-13",
        checkOut: "2026-08-13",
      }).success,
    ).toBe(false);
    expect(
      bookingRequestSchema.safeParse({ ...request, checkIn: "2026-08-xx" }).success,
    ).toBe(false);
  });

  it("rejects unsafe profile values", () => {
    expect(
      profileSchema.safeParse({ displayName: "", preferredLocale: "en" }).success,
    ).toBe(false);
    expect(
      profileSchema.safeParse({ displayName: "Amina", preferredLocale: "ur" }).success,
    ).toBe(false);
  });
});
