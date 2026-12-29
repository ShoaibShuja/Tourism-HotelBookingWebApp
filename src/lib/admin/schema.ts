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
const optionalCoordinate = (minimum: number, maximum: number) =>
  z.preprocess(
    (value) => (value === "" || value === null ? undefined : value),
    z.coerce.number().min(minimum).max(maximum).optional(),
  );

export const listingSchema = z
  .object({
    id: z.string().uuid().optional(),
    kind: z.enum(["hotel", "attraction"]),
    slug: z
      .string()
      .trim()
      .regex(/^[a-z0-9-]+$/),
    cityId: z.coerce.number().int().positive(),
    latitude: optionalCoordinate(-90, 90),
    longitude: optionalCoordinate(-180, 180),
    title: localized,
    summary: z.object({
      en: z.string().trim().min(1).max(400),
      fa: z.string().trim().min(1).max(400),
      ps: z.string().trim().min(1).max(400),
    }),
    description: localizedLong,
    category: localized,
    address: z
      .object({
        en: z.string().trim().max(180),
        fa: z.string().trim().max(180),
        ps: z.string().trim().max(180),
      })
      .optional(),
    amenityIds: z.array(z.string().uuid()).default([]),
    starRating: z.coerce.number().min(1).max(5).optional(),
    basePriceAfn: z.coerce.number().int().positive().optional(),
    maxGuests: z.coerce.number().int().min(1).max(100).optional(),
  })
  .superRefine((data, ctx) => {
    if ((data.latitude === undefined) !== (data.longitude === undefined)) {
      ctx.addIssue({
        code: "custom",
        path: [data.latitude === undefined ? "latitude" : "longitude"],
        message: "Latitude and longitude must be provided together.",
      });
    }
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
    id: z.uuid().optional(),
    hotelId: z.string().uuid(),
    checkIn: z.string().date(),
    checkOut: z.string().date(),
    note: z.string().trim().max(1000).optional(),
  })
  .refine((value) => value.checkIn < value.checkOut, {
    path: ["checkOut"],
    message: "Check-out must be after check-in.",
  });
export const bookingTransitionSchema = z
  .object({
    bookingId: z.string().uuid(),
    action: z.enum(["confirm", "reject", "complete"]),
    reason: z.string().trim().max(1000).optional(),
  })
  .refine(({ action, reason }) => action !== "reject" || Boolean(reason), {
    path: ["reason"],
  });
export const inquirySchema = z.object({
  id: z.string().uuid(),
  status: z.enum(["new", "in_progress", "closed"]),
  note: z.string().trim().max(4000).optional(),
});
export type ListingFormInput = z.input<typeof listingSchema>;
export type ListingInput = z.output<typeof listingSchema>;

export const imageAltSchema = localized;
export const hotelImageSchema = z.object({
  hotelId: z.uuid(),
  imageId: z.uuid(),
  alt: imageAltSchema,
  order: z.coerce.number().int().min(0).max(32766),
  cover: z.boolean(),
});
