import { z } from "zod";
import { isDateOnly } from "@/lib/booking/dates";

const stayFields = {
  checkIn: z.string().refine(isDateOnly),
  checkOut: z.string().refine(isDateOnly),
  guestCount: z.coerce.number().int().min(1).max(100),
};

export const staySelectionSchema = z
  .object(stayFields)
  .refine((stay) => stay.checkIn < stay.checkOut, { path: ["checkOut"] });

export const bookingRequestSchema = z
  .object({
    ...stayFields,
    hotelId: z.uuid(),
    guestName: z.string().trim().min(1).max(120),
    contactEmail: z.string().trim().email().max(254),
    contactPhone: z.string().trim().max(32).optional(),
    requestToken: z.uuid(),
  })
  .superRefine(({ checkIn, checkOut }, context) => {
    if (checkIn >= checkOut)
      context.addIssue({
        code: "custom",
        path: ["checkOut"],
        message: "check_out_after_check_in",
      });
  });

export const profileSchema = z.object({
  displayName: z.string().trim().min(1).max(120),
  preferredLocale: z.enum(["en", "fa", "ps"]),
});

export type BookingRequestFormInput = z.input<typeof bookingRequestSchema>;
export type BookingRequestInput = z.output<typeof bookingRequestSchema>;
export type ProfileInput = z.infer<typeof profileSchema>;
