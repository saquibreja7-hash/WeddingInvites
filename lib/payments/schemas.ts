import { z } from "zod";
import { isPaidPlan } from "@/lib/payments/plans";

export const createOrderSchema = z.object({
  plan: z.string().refine(isPaidPlan, "Invalid plan."),
});

export const verifyPaymentSchema = z.object({
  plan: z.string().refine(isPaidPlan, "Invalid plan."),
  razorpayOrderId: z.string().min(1),
  razorpayPaymentId: z.string().min(1),
  razorpaySignature: z.string().min(1),
});
