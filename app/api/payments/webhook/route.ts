import { NextResponse, type NextRequest } from "next/server";
import { serverError } from "@/lib/api/responses";
import { plans, type AppPlan } from "@/lib/payments/plans";
import { verifyWebhookSignature } from "@/lib/razorpay/signature";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

type RazorpayWebhookPayload = {
  event: "payment.captured" | "payment.failed" | "refund.created" | string;
  payload?: {
    payment?: {
      entity?: {
        id?: string;
        amount?: number;
        notes?: {
          user_id?: string;
          plan?: AppPlan;
        };
      };
    };
    refund?: {
      entity?: {
        payment_id?: string;
      };
    };
  };
};

export async function POST(request: NextRequest) {
  const rawBody = await request.text();
  const signature = request.headers.get("x-razorpay-signature");

  if (!signature || !verifyWebhookSignature(rawBody, signature)) {
    return NextResponse.json({ error: "Invalid webhook signature." }, { status: 400 });
  }

  try {
    const payload = JSON.parse(rawBody) as RazorpayWebhookPayload;
    const supabase = createSupabaseAdminClient();

    if (payload.event === "payment.captured" || payload.event === "payment.failed") {
      const payment = payload.payload?.payment?.entity;
      const paymentId = payment?.id;
      const userId = payment?.notes?.user_id;
      const plan = payment?.notes?.plan;

      if (!paymentId || !userId || !plan || !(plan in plans)) {
        return NextResponse.json({ ok: true, ignored: true });
      }

      const status = payload.event === "payment.captured" ? "paid" : "failed";
      const { error: paymentError } = await supabase.from("payments").upsert(
        {
          user_id: userId,
          razorpay_payment_id: paymentId,
          amount: payment.amount ?? plans[plan].amount,
          plan,
          status,
        },
        {
          onConflict: "razorpay_payment_id",
        },
      );

      if (paymentError) {
        return serverError(paymentError);
      }

      if (status === "paid") {
        const { error: userError } = await supabase.from("users").update({ plan }).eq("id", userId);

        if (userError) {
          return serverError(userError);
        }
      }
    }

    if (payload.event === "refund.created") {
      const paymentId = payload.payload?.refund?.entity?.payment_id;

      if (paymentId) {
        const { error } = await supabase
          .from("payments")
          .update({ status: "refunded" })
          .eq("razorpay_payment_id", paymentId);

        if (error) {
          return serverError(error);
        }
      }
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    return serverError(error);
  }
}
