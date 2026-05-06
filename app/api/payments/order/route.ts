import { randomUUID } from "crypto";
import { NextResponse, type NextRequest } from "next/server";
import { badRequest, serverError, unauthorized } from "@/lib/api/responses";
import { getUser } from "@/lib/auth/get-user";
import { createOrderSchema } from "@/lib/payments/schemas";
import { plans } from "@/lib/payments/plans";
import { getRazorpayClient } from "@/lib/razorpay/client";

export async function POST(request: NextRequest) {
  const user = await getUser();

  if (!user) {
    return unauthorized();
  }

  try {
    const body = createOrderSchema.parse(await request.json());
    const plan = plans[body.plan];
    const razorpay = getRazorpayClient();
    const order = await razorpay.orders.create({
      amount: plan.amount,
      currency: "INR",
      receipt: `shaadi_${randomUUID()}`,
      notes: {
        user_id: user.id,
        plan: body.plan,
      },
    });

    return NextResponse.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ?? process.env.RAZORPAY_KEY_ID,
    });
  } catch (error) {
    if (error instanceof Error && error.message.includes("Razorpay")) {
      return serverError(error);
    }

    return badRequest(error);
  }
}
