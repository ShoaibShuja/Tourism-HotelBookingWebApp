import { z } from "zod";

export const favoriteSchema = z.object({
  kind: z.enum(["hotel", "attraction"]),
  listingId: z.uuid(),
  isFavorite: z.boolean(),
});
export const reviewSchema = z.object({
  bookingId: z.uuid(),
  rating: z.coerce.number().int().min(1).max(5),
  title: z.string().trim().max(180),
  body: z.string().trim().min(1).max(3000),
});
export const inquirySchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().email().max(254),
  message: z.string().trim().min(1).max(4000),
  website: z.string().max(200).optional(),
});
