import { SignInForm } from "@/components/auth/sign-in-form";

export default function SignInPage({
  searchParams,
}: {
  searchParams: { next?: string };
}) {
  return (
    <main className="container flex min-h-screen items-center justify-center py-10">
      <SignInForm nextPath={searchParams.next} />
    </main>
  );
}
