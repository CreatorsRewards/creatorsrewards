"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import {
  AuthShell,
  FONT_BODY,
  FONT_DISPLAY,
  FormField,
  OnboardingBack,
  PrimaryButton,
  TEXT_PRIMARY,
} from "@/app/components/onboarding/OnboardingParts";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canSubmit = email.trim().length > 0 && !submitting;

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!canSubmit) return;
    setError(null);
    setSubmitting(true);

    const trimmed = email.trim();
    const resetHref = `/reset-password?email=${encodeURIComponent(trimmed)}`;

    try {
      // The proxy route forwards to NestJS POST /auth/forgot-password
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmed }),
      });

      // The Nest API doesn't implement /auth/forgot-password yet — continue in
      // client-side mock mode so the reset-code flow can still be exercised.
      if (res.status === 404) {
        router.push(resetHref);
        return;
      }

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        const message = Array.isArray(data?.message)
          ? data.message.join(", ")
          : data?.message;
        setError(message ?? "We couldn't send the code. Please try again.");
        return;
      }

      router.push(resetHref);
    } catch {
      setError("Something went wrong. Check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell>
      <OnboardingBack href="/sign-in" label="Back to sign in" />

      <h1
        className={`mt-6 text-[22px] font-medium leading-[30px] ${FONT_DISPLAY} ${TEXT_PRIMARY}`}
      >
        Reset your password
      </h1>
      <p className={`mt-2 text-[16px] leading-6 ${FONT_BODY} ${TEXT_PRIMARY}/70`}>
        Enter the email tied to your account and we&apos;ll send a code.
      </p>

      <form onSubmit={handleSubmit} className="mt-8 flex flex-1 flex-col gap-5">
        {error && (
          <p
            role="alert"
            className="rounded-lg bg-red-50 px-3 py-2 text-[14px] leading-5 text-red-700"
          >
            {error}
          </p>
        )}

        <FormField
          id="email"
          label="EMAIL"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="amara@email.com"
          value={email}
          onChange={setEmail}
        />

        <div className="mt-auto pt-4">
          <PrimaryButton
            type="submit"
            disabled={!canSubmit}
            loading={submitting}
          >
            Send Reset Code
          </PrimaryButton>
        </div>
      </form>
    </AuthShell>
  );
}
