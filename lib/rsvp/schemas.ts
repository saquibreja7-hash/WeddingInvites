import { parsePhoneNumberFromString } from "libphonenumber-js";
import { z } from "zod";

export const rsvpSchema = z.object({
  guestName: z.string().trim().min(1).max(120),
  guestPhone: z
    .string()
    .trim()
    .transform((value, context) => {
      const phone = parsePhoneNumberFromString(value, "IN");

      if (!phone?.isValid() || phone.country !== "IN") {
        context.addIssue({
          code: "custom",
          message: "Enter a valid Indian mobile number.",
        });
        return z.NEVER;
      }

      return phone.number;
    }),
  attending: z.boolean(),
  guestCount: z.number().int().min(1).max(10),
  eventIds: z.array(z.string().uuid()).default([]),
  foodPreference: z.enum(["veg", "non_veg", "jain"]),
  message: z.string().trim().max(500).nullable().optional(),
});

export type RsvpFormInput = z.input<typeof rsvpSchema>;
export type RsvpInput = z.infer<typeof rsvpSchema>;
