import { NextResponse, type NextRequest } from "next/server";
import { badRequest, serverError, unauthorized } from "@/lib/api/responses";
import { getUser } from "@/lib/auth/get-user";
import { plans } from "@/lib/payments/plans";
import { verifyPaymentSchema } from "@/lib/payments/schemas";
import { verifyPaymentSignature } from "@/lib/razorpay/signature";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  const user = await getUser();

  if (!user) {
    return unauthorized();
  }

  try {
    const body = verifyPaymentSchema.parse(await request.json());

    if (!verifyPaymentSignature(body.razorpayOrderId, body.razorpayPaymentId, body.razorpaySignature)) {
      return NextResponse.json({ error: "Invalid payment signature." }, { status: 400 });
    }

    const supabase = createSupabaseServerClient();
    const { error: paymentError } = await supabase.from("payments").upsert(
      {
        user_id: user.id,
        razorpay_payment_id: body.razorpayPaymentId,
        amount: plans[body.plan].amount,
        plan: body.plan,
        status: "paid",
      },
      {
        onConflict: "razorpay_payment_id",
      },
    );

    if (paymentError) {
      return serverError(paymentError);
    }

    const { error: userError } = await supabase.from("users").update({ plan: body.plan }).eq("id", user.id);

    if (userError) {
      return serverError(userError);
    }

    return NextResponse.json({ ok: true, plan: body.plan });
  } catch (error) {
    return badRequest(error);
  }
}
