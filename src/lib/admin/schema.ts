import { z } from "zod";

const localized = z.object({
  en: z.string().trim().min(1).max(180),
  fa: z.string().trim().min(1).max(180),
  ps: z.string().trim().min(1).max(180),
});
const localizedLong = z.object({
  en: z.string().trim().min(1),
  fa: z.string().trim().min(1),
  ps: z.string().trim().min(1),
});

export const listingSchema = z
  .object({
    id: z.string().uuid().optional(),
    kind: z.enum(["hotel", "attraction"]),
    slug: z
      .string()
      .trim()
      .regex(/^[a-z0-9-]+$/),
    cityId: z.coerce.number().int().positive(),
    latitude: z.coerce.number().min(-90).max(90).optional(),
    longitude: z.coerce.number().min(-180).max(180).optional(),
    title: localized,
    summary: z.object({
      en: z.string().trim().min(1).max(400),
      fa: z.string().trim().min(1).max(400),
      ps: z.string().trim().min(1).max(400),
    }),
    description: localizedLong,
    category: localized,
    address: localized.optional(),
    amenityIds: z.array(z.string().uuid()).default([]),
    starRating: z.coerce.number().min(1).max(5).optional(),
    basePriceAfn: z.coerce.number().int().positive().optional(),
    maxGuests: z.coerce.number().int().positive().optional(),
  })
  .superRefine((data, ctx) => {
    if (
      data.kind === "hotel" &&
      (!data.starRating || !data.basePriceAfn || !data.maxGuests)
    )
      ctx.addIssue({
        code: "custom",
        message: "Hotel pricing, rating, and guest capacity are required.",
      });
  });

export const availabilityBlockSchema = z
  .object({
    hotelId: z.string().uuid(),
    checkIn: z.string().date(),
    checkOut: z.string().date(),
    note: z.string().trim().max(1000).optional(),
  })
  .refine((value) => value.checkIn < value.checkOut, {
    message: "Check-out must be after check-in.",
  });
export const bookingTransitionSchema = z.object({
  bookingId: z.string().uuid(),
  action: z.enum(["confirm", "reject", "complete"]),
  reason: z.string().trim().max(1000).optional(),
});
export const inquirySchema = z.object({
  id: z.string().uuid(),
  status: z.enum(["new", "in_progress", "closed"]),
  note: z.string().trim().max(4000).optional(),
});
export type ListingFormInput = z.input<typeof listingSchema>;
export type ListingInput = z.output<typeof listingSchema>;
