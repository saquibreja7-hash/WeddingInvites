import { VerifyOtpForm } from "@/components/auth/verify-otp-form";

export default function VerifyOtpPage({
  searchParams,
}: {
  searchParams: { phone?: string; next?: string };
}) {
  return (
    <main className="container flex min-h-screen items-center justify-center py-10">
      <VerifyOtpForm phone={searchParams.phone} nextPath={searchParams.next} />
    </main>
  );
}
