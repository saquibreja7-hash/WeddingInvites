import "server-only";

import Razorpay from "razorpay";
import { serverEnv } from "@/lib/env";

export function getRazorpayClient() {
  const keyId = process.env.RAZORPAY_KEY_ID ?? process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
  const keySecret = serverEnv.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret) {
    throw new Error("Missing Razorpay credentials.");
  }

  return new Razorpay({
    key_id: keyId,
    key_secret: keySecret,
  });
}
