import crypto from "crypto";
import { serverEnv } from "@/lib/env";

function timingSafeEqualHex(left: string, right: string) {
  const leftBuffer = Buffer.from(left, "hex");
  const rightBuffer = Buffer.from(right, "hex");

  return leftBuffer.length === rightBuffer.length && crypto.timingSafeEqual(leftBuffer, rightBuffer);
}

export function verifyPaymentSignature(orderId: string, paymentId: string, signature: string) {
  if (!serverEnv.RAZORPAY_KEY_SECRET) {
    throw new Error("Missing Razorpay key secret.");
  }

  const expected = crypto
    .createHmac("sha256", serverEnv.RAZORPAY_KEY_SECRET)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");

  return timingSafeEqualHex(expected, signature);
}

export function verifyWebhookSignature(rawBody: string, signature: string) {
  if (!serverEnv.RAZORPAY_WEBHOOK_SECRET) {
    throw new Error("Missing Razorpay webhook secret.");
  }

  const expected = crypto
    .createHmac("sha256", serverEnv.RAZORPAY_WEBHOOK_SECRET)
    .update(rawBody)
    .digest("hex");

  return timingSafeEqualHex(expected, signature);
}
