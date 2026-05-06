import { cache } from "react";
import { hasSupabasePublicEnv } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type InviteEvent = {
  id: string;
  name: string;
  eventDate: string;
  startTime: string;
  endTime: string | null;
  venueName: string;
  venueAddress: string;
  mapLink: string;
  dressCode: string | null;
  description: string | null;
  sortOrder: number;
};

export type InviteWedding = {
  id: string;
  slug: string;
  brideName: string;
  groomName: string;
  weddingDate: string;
  coverImageUrl: string | null;
  story: string | null;
  themeId: string;
  language: "en" | "hi";
  isPublished: boolean;
  hosts: string[];
  events: InviteEvent[];
};

const demoWedding: InviteWedding = {
  id: "demo",
  slug: "priya-rohan-2026",
  brideName: "Priya",
  groomName: "Rohan",
  weddingDate: "2026-11-15",
  coverImageUrl: null,
  story:
    "We met through friends, bonded over food and travel, and are excited to celebrate with everyone we love.",
  themeId: "royal",
  language: "en",
  isPublished: true,
  hosts: ["With blessings from the Sharma and Mehta families"],
  events: [
    {
      id: "haldi",
      name: "Haldi",
      eventDate: "2026-11-13",
      startTime: "10:00",
      endTime: "12:00",
      venueName: "The Courtyard",
      venueAddress: "MG Road, Bengaluru, Karnataka",
      mapLink: "https://maps.google.com/?q=MG+Road+Bengaluru",
      dressCode: "Yellow",
      description: "A joyful morning ceremony with close family.",
      sortOrder: 1,
    },
    {
      id: "mehendi",
      name: "Mehendi",
      eventDate: "2026-11-13",
      startTime: "17:00",
      endTime: "20:00",
      venueName: "Garden Pavilion",
      venueAddress: "Indiranagar, Bengaluru, Karnataka",
      mapLink: "https://maps.google.com/?q=Indiranagar+Bengaluru",
      dressCode: "Green festive",
      description: "Mehendi, music, and snacks.",
      sortOrder: 2,
    },
    {
      id: "wedding",
      name: "Wedding",
      eventDate: "2026-11-15",
      startTime: "09:30",
      endTime: "13:00",
      venueName: "Temple Hall",
      venueAddress: "Basavanagudi, Bengaluru, Karnataka",
      mapLink: "https://maps.google.com/?q=Basavanagudi+Bengaluru",
      dressCode: "Traditional",
      description: "The wedding ceremony and lunch.",
      sortOrder: 3,
    },
  ],
};

export const getInviteBySlug = cache(async (slug: string): Promise<InviteWedding | null> => {
  if (!hasSupabasePublicEnv()) {
    return slug === demoWedding.slug ? demoWedding : null;
  }

  const supabase = createSupabaseServerClient();
  const { data, error } = await supabase
    .from("weddings")
    .select(
      `
        id,
        slug,
        bride_name,
        groom_name,
        wedding_date,
        cover_image_url,
        story,
        theme_id,
        language,
        is_published,
        events (
          id,
          name,
          event_date,
          start_time,
          end_time,
          venue_name,
          venue_address,
          map_link,
          dress_code,
          description,
          sort_order
        )
      `,
    )
    .eq("slug", slug)
    .eq("is_published", true)
    .single();

  if (error || !data) {
    return null;
  }

  return {
    id: data.id,
    slug: data.slug,
    brideName: data.bride_name,
    groomName: data.groom_name,
    weddingDate: data.wedding_date,
    coverImageUrl: data.cover_image_url,
    story: data.story,
    themeId: data.theme_id,
    language: data.language,
    isPublished: data.is_published,
    hosts: ["With blessings from both families"],
    events: [...(data.events ?? [])]
      .sort((a, b) => {
        const dateCompare = a.event_date.localeCompare(b.event_date);
        if (dateCompare !== 0) return dateCompare;
        return a.sort_order - b.sort_order;
      })
      .map((event) => ({
        id: event.id,
        name: event.name,
        eventDate: event.event_date,
        startTime: event.start_time,
        endTime: event.end_time,
        venueName: event.venue_name,
        venueAddress: event.venue_address,
        mapLink: event.map_link,
        dressCode: event.dress_code,
        description: event.description,
        sortOrder: event.sort_order,
      })),
  };
});

export async function getPublishedInviteSlugs() {
  if (!hasSupabasePublicEnv()) {
    return [{ slug: demoWedding.slug }];
  }

  const supabase = createSupabaseServerClient();
  const { data } = await supabase.from("weddings").select("slug").eq("is_published", true).limit(100);

  return data ?? [];
}
