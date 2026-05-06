"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

type VerifyOtpFormProps = {
  phone?: string;
  nextPath?: string;
};

export function VerifyOtpForm({ phone, nextPath = "/dashboard" }: VerifyOtpFormProps) {
  const router = useRouter();
  const [token, setToken] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  async function verifyOtp(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!phone) {
      setError("Phone number is missing. Start sign in again.");
      return;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.auth.verifyOtp({
        phone,
        token,
        type: "sms",
      });

      if (error) {
        setError(error.message);
        return;
      }

      router.replace(nextPath);
      router.refresh();
    } catch (error) {
      setError(error instanceof Error ? error.message : "Unable to verify OTP.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Verify OTP</CardTitle>
        <CardDescription>Enter the code sent to {phone ?? "your phone"}.</CardDescription>
      </CardHeader>
      <CardContent>
        <form className="space-y-4" onSubmit={verifyOtp}>
          <div className="space-y-2">
            <Label htmlFor="otp">OTP code</Label>
            <Input
              id="otp"
              inputMode="numeric"
              maxLength={6}
              value={token}
              onChange={(event) => setToken(event.target.value)}
              required
            />
          </div>
          <Button className="w-full" type="submit" disabled={isSubmitting || !phone}>
            Verify and continue
          </Button>
        </form>
        {error ? <p className="mt-4 text-sm text-destructive">{error}</p> : null}
      </CardContent>
    </Card>
  );
}
