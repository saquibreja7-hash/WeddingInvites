"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Search, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

type SignInFormProps = {
  nextPath?: string;
};

export function SignInForm({ nextPath = "/dashboard" }: SignInFormProps) {
  const router = useRouter();
  const [phone, setPhone] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const redirectTo =
    typeof window !== "undefined"
      ? `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`
      : undefined;

  async function signInWithGoogle() {
    setError(null);
    setIsSubmitting(true);

    try {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo,
        },
      });

      if (error) {
        setError(error.message);
      }
    } catch (error) {
      setError(error instanceof Error ? error.message : "Unable to start Google sign in.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function requestPhoneOtp(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    const normalizedPhone = phone.startsWith("+91") ? phone : `+91${phone.replace(/\D/g, "")}`;

    try {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.auth.signInWithOtp({
        phone: normalizedPhone,
      });

      if (error) {
        setError(error.message);
        return;
      }

      router.push(`/verify-otp?phone=${encodeURIComponent(normalizedPhone)}&next=${encodeURIComponent(nextPath)}`);
    } catch (error) {
      setError(error instanceof Error ? error.message : "Unable to send OTP.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Sign in</CardTitle>
        <CardDescription>Create and manage your wedding invite.</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="google" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="google">Google</TabsTrigger>
            <TabsTrigger value="phone">Phone</TabsTrigger>
          </TabsList>
          <TabsContent value="google" className="space-y-4 pt-4">
            <Button className="w-full gap-2" onClick={signInWithGoogle} disabled={isSubmitting}>
              <Search className="size-4" aria-hidden="true" />
              Continue with Google
            </Button>
          </TabsContent>
          <TabsContent value="phone" className="pt-4">
            <form className="space-y-4" onSubmit={requestPhoneOtp}>
              <div className="space-y-2">
                <Label htmlFor="phone">Indian mobile number</Label>
                <Input
                  id="phone"
                  inputMode="tel"
                  placeholder="9876543210"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  required
                />
              </div>
              <Button className="w-full gap-2" type="submit" disabled={isSubmitting}>
                <Smartphone className="size-4" aria-hidden="true" />
                Send OTP
              </Button>
            </form>
          </TabsContent>
        </Tabs>
        {error ? <p className="mt-4 text-sm text-destructive">{error}</p> : null}
      </CardContent>
    </Card>
  );
}
