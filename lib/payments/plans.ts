export type PaidPlan = "pro" | "premium" | "royal";
export type AppPlan = "free" | PaidPlan;

export const plans: Record<AppPlan, { name: string; amount: number; rsvpLimit: number; galleryLimit: number }> = {
  free: {
    name: "Free",
    amount: 0,
    rsvpLimit: 50,
    galleryLimit: 0,
  },
  pro: {
    name: "Pro",
    amount: 99_900,
    rsvpLimit: 250,
    galleryLimit: 50,
  },
  premium: {
    name: "Premium",
    amount: 299_900,
    rsvpLimit: Number.POSITIVE_INFINITY,
    galleryLimit: 500,
  },
  royal: {
    name: "Royal",
    amount: 499_900,
    rsvpLimit: Number.POSITIVE_INFINITY,
    galleryLimit: Number.POSITIVE_INFINITY,
  },
};

export function isPaidPlan(value: string): value is PaidPlan {
  return value === "pro" || value === "premium" || value === "royal";
}
