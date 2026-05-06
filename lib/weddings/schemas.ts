import { z } from "zod";
import { generateWeddingSlug, isSlugAllowed, slugify } from "@/lib/weddings/slug";

export const weddingCreateSchema = z.object({
  brideName: z.string().trim().min(1).max(120),
  groomName: z.string().trim().min(1).max(120),
  weddingDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  themeId: z.string().trim().min(1).max(80).default("royal"),
  language: z.enum(["en", "hi"]).default("en"),
  slug: z.string().trim().min(1).max(120).optional(),
});

export const weddingPatchSchema = z
  .object({
    brideName: z.string().trim().min(1).max(120).optional(),
    groomName: z.string().trim().min(1).max(120).optional(),
    weddingDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    coverImageUrl: z.string().url().nullable().optional(),
    story: z.string().trim().max(500).nullable().optional(),
    themeId: z.string().trim().min(1).max(80).optional(),
    language: z.enum(["en", "hi"]).optional(),
    slug: z.string().trim().min(1).max(120).optional(),
  })
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one field is required.",
  });

export const eventCreateSchema = z.object({
  name: z.string().trim().min(1).max(120),
  eventDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  startTime: z.string().regex(/^\d{2}:\d{2}$/),
  endTime: z.string().regex(/^\d{2}:\d{2}$/).nullable().optional(),
  venueName: z.string().trim().min(1).max(160),
  venueAddress: z.string().trim().min(1).max(500),
  mapLink: z.string().url().optional(),
  dressCode: z.string().trim().max(120).nullable().optional(),
  description: z.string().trim().max(500).nullable().optional(),
  sortOrder: z.number().int().min(0).default(0),
});

export const eventPatchSchema = eventCreateSchema.partial().refine((value) => Object.keys(value).length > 0, {
  message: "At least one field is required.",
});

export function normalizeCreateWedding(input: z.infer<typeof weddingCreateSchema>) {
  const slug = slugify(input.slug ?? generateWeddingSlug(input.brideName, input.groomName, input.weddingDate));

  if (!slug || !isSlugAllowed(slug)) {
    throw new Error("Slug is not allowed.");
  }

  return {
    slug,
    bride_name: input.brideName,
    groom_name: input.groomName,
    wedding_date: input.weddingDate,
    theme_id: input.themeId,
    language: input.language,
  };
}

export function normalizePatchWedding(input: z.infer<typeof weddingPatchSchema>) {
  const patch: Record<string, unknown> = {};

  if (input.brideName !== undefined) patch.bride_name = input.brideName;
  if (input.groomName !== undefined) patch.groom_name = input.groomName;
  if (input.weddingDate !== undefined) patch.wedding_date = input.weddingDate;
  if (input.coverImageUrl !== undefined) patch.cover_image_url = input.coverImageUrl;
  if (input.story !== undefined) patch.story = input.story;
  if (input.themeId !== undefined) patch.theme_id = input.themeId;
  if (input.language !== undefined) patch.language = input.language;

  if (input.slug !== undefined) {
    const slug = slugify(input.slug);
    if (!slug || !isSlugAllowed(slug)) {
      throw new Error("Slug is not allowed.");
    }
    patch.slug = slug;
  }

  return patch;
}

export function normalizeEvent(input: z.infer<typeof eventCreateSchema> | z.infer<typeof eventPatchSchema>) {
  const event: Record<string, unknown> = {};

  if (input.name !== undefined) event.name = input.name;
  if (input.eventDate !== undefined) event.event_date = input.eventDate;
  if (input.startTime !== undefined) event.start_time = input.startTime;
  if (input.endTime !== undefined) event.end_time = input.endTime;
  if (input.venueName !== undefined) event.venue_name = input.venueName;
  if (input.venueAddress !== undefined) event.venue_address = input.venueAddress;
  if (input.mapLink !== undefined) event.map_link = input.mapLink;
  if (input.dressCode !== undefined) event.dress_code = input.dressCode;
  if (input.description !== undefined) event.description = input.description;
  if (input.sortOrder !== undefined) event.sort_order = input.sortOrder;

  return event;
}
