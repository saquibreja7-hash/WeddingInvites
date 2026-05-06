import type { AppPlan } from "@/lib/payments/plans";
import { plans } from "@/lib/payments/plans";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const planRank: Record<AppPlan, number> = {
  free: 0,
  pro: 1,
  premium: 2,
  royal: 3,
};

export async function getUserPlan(userId: string): Promise<AppPlan> {
  const supabase = createSupabaseServerClient();
  const { data } = await supabase.from("users").select("plan").eq("id", userId).single();

  return (data?.plan as AppPlan | undefined) ?? "free";
}

export async function userHasPlan(userId: string, requiredPlan: AppPlan) {
  const currentPlan = await getUserPlan(userId);
  return planRank[currentPlan] >= planRank[requiredPlan];
}

export function getRsvpLimit(plan: AppPlan) {
  return plans[plan].rsvpLimit;
}

export function getGalleryLimit(plan: AppPlan) {
  return plans[plan].galleryLimit;
}
