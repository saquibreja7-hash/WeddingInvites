"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import type { PaidPlan } from "@/lib/payments/plans";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

type PricingCheckoutProps = {
  plan: PaidPlan;
};

export function PricingCheckout({ plan }: PricingCheckoutProps) {
  const [status, setStatus] = React.useState("");

  React.useEffect(() => {
    if (document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]')) {
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    document.body.appendChild(script);
  }, []);

  async function upgrade() {
    setStatus("Creating order...");

    const orderResponse = await fetch("/api/payments/order", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ plan }),
    });
    const order = (await orderResponse.json()) as {
      orderId?: string;
      amount?: number;
      currency?: string;
      keyId?: string;
      error?: string;
    };

    if (!orderResponse.ok || !order.orderId || !order.keyId) {
      setStatus(order.error ?? "Could not create order.");
      return;
    }

    if (!window.Razorpay) {
      setStatus("Razorpay Checkout is still loading.");
      return;
    }

    const checkout = new window.Razorpay({
      key: order.keyId,
      amount: order.amount,
      currency: order.currency,
      order_id: order.orderId,
      name: "ShaadiInvite",
      description: `${plan} upgrade`,
      handler: async (response: {
        razorpay_order_id: string;
        razorpay_payment_id: string;
        razorpay_signature: string;
      }) => {
        setStatus("Verifying payment...");
        const verifyResponse = await fetch("/api/payments/verify", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            plan,
            razorpayOrderId: response.razorpay_order_id,
            razorpayPaymentId: response.razorpay_payment_id,
            razorpaySignature: response.razorpay_signature,
          }),
        });
        const verify = (await verifyResponse.json()) as { error?: string };
        setStatus(verifyResponse.ok ? "Plan upgraded." : verify.error ?? "Payment verification failed.");
      },
      theme: {
        color: "#ad143d",
      },
    });

    checkout.open();
  }

  return (
    <div className="space-y-2">
      <Button className="w-full" onClick={() => void upgrade()}>
        Upgrade
      </Button>
      {status ? <p className="text-sm text-muted-foreground">{status}</p> : null}
    </div>
  );
}
