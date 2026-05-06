import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { DashboardRsvp } from "@/lib/rsvp/dashboard";

type RawRsvp = {
  id: string;
  guest_name: string;
  guest_phone: string;
  attending: boolean;
  guest_count: number;
  food_preference: "veg" | "non_veg" | "jain";
  message: string | null;
  created_at: string;
  rsvp_events?: Array<{
    events?: { name: string } | Array<{ name: string }> | null;
  }>;
};

export async function getWeddingRsvps(weddingId: string, userId: string) {
  const supabase = createSupabaseServerClient();
  const { data: wedding, error: weddingError } = await supabase
    .from("weddings")
    .select("id")
    .eq("id", weddingId)
    .eq("user_id", userId)
    .single();

  if (weddingError || !wedding) {
    return null;
  }

  const { data, error } = await supabase
    .from("rsvps")
    .select(
      `
        id,
        guest_name,
        guest_phone,
        attending,
        guest_count,
        food_preference,
        message,
        created_at,
        rsvp_events (
          events (
            name
          )
        )
      `,
    )
    .eq("wedding_id", weddingId)
    .order("created_at", { ascending: false });

  if (error) {
    throw error;
  }

  return ((data ?? []) as unknown as RawRsvp[]).map<DashboardRsvp>((rsvp) => ({
    id: rsvp.id,
    guestName: rsvp.guest_name,
    guestPhone: rsvp.guest_phone,
    attending: rsvp.attending,
    guestCount: rsvp.guest_count,
    foodPreference: rsvp.food_preference,
    message: rsvp.message,
    createdAt: rsvp.created_at,
    eventNames: (rsvp.rsvp_events ?? []).flatMap((item) => {
      if (!item.events) return [];
      if (Array.isArray(item.events)) return item.events.map((event) => event.name);
      return [item.events.name];
    }),
  }));
}
