import { Check } from "lucide-react";
import { PricingCheckout } from "@/components/marketing/pricing-checkout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { plans, type AppPlan, type PaidPlan } from "@/lib/payments/plans";

const tiers: Array<{
  id: AppPlan;
  price: string;
  features: string[];
}> = [
  {
    id: "free",
    price: "Free",
    features: ["1 wedding site", "50 RSVPs", "Custom URL slug"],
  },
  {
    id: "pro",
    price: "₹999",
    features: ["250 RSVPs", "50 photo gallery", "All launch themes"],
  },
  {
    id: "premium",
    price: "₹2,999",
    features: ["Unlimited RSVPs", "500 photo gallery", "Custom domain"],
  },
  {
    id: "royal",
    price: "₹4,999",
    features: ["Unlimited gallery", "Custom design support", "Priority support"],
  },
];

export default function PricingPage() {
  return (
    <main className="container min-h-screen py-12">
      <div className="mb-10 max-w-2xl">
        <h1 className="text-4xl font-semibold">Pricing</h1>
        <p className="mt-3 text-muted-foreground">
          Start free and upgrade when your guest list grows.
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {tiers.map((tier) => (
          <Card key={tier.id}>
            <CardHeader>
              <CardTitle>{plans[tier.id].name}</CardTitle>
              <CardDescription>{tier.price}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <ul className="space-y-3 text-sm">
                {tier.features.map((feature) => (
                  <li key={feature} className="flex gap-2">
                    <Check className="size-4 text-primary" aria-hidden="true" />
                    {feature}
                  </li>
                ))}
              </ul>
              {tier.id === "free" ? (
                <p className="text-sm text-muted-foreground">Included for every account.</p>
              ) : (
                <PricingCheckout plan={tier.id as PaidPlan} />
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </main>
  );
}
