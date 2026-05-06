import { requireUser } from "@/lib/auth/get-user";
import { OnboardingWizard } from "@/components/dashboard/onboarding-wizard";

export default async function OnboardingPage() {
  await requireUser();

  return (
    <main className="min-h-screen py-6 sm:py-10">
      <OnboardingWizard />
    </main>
  );
}
