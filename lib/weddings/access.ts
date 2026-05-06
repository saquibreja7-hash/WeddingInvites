import type { SupabaseClient } from "@supabase/supabase-js";

export async function userOwnsWedding(
  supabase: SupabaseClient,
  weddingId: string,
  userId: string,
) {
  const { data, error } = await supabase
    .from("weddings")
    .select("id")
    .eq("id", weddingId)
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return Boolean(data);
}
