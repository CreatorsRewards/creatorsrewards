"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Mail } from "lucide-react";

import {
  AuthShell,
  FONT_BODY,
  FONT_DISPLAY,
  PrimaryButton,
  TEXT_PRIMARY,
} from "@/app/components/onboarding/OnboardingParts";

export default function VerifyEmailPage() {
  const searchParams = useSearchParams();
  const email = searchParams.get("email") ?? "";
  const [resending, setResending] = useState(false);
  const [resent, setResent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleResend = async () => {
    setError(null);
    setResending(true);
    try {
      const res = await fetch("/api/auth/verify-email/resend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      if (!res.ok) {
        setError("Couldn't resend the verification email. Try again later.");
        return;
      }
      setResent(true);
    } catch {
      setError("Something went wrong. Check your connection and try again.");
    } finally {
      setResending(false);
    }
  };

  return (
    <AuthShell>
      <Link
        href="/sign-in"
        className={`flex items-center gap-1.5 self-start text-[14px] leading-5 ${FONT_BODY} ${TEXT_PRIMARY}/60 no-underline transition-colors hover:text-(--figma-text-primary)`}
      >
        <ArrowLeft size={16} strokeWidth={2} aria-hidden="true" /> Back to Sign In
      </Link>

      <div className="mt-4">
        <span
          className={`inline-flex h-10 items-center gap-1.5 rounded-2xl bg-(--figma-pink) px-3.5 text-[14px] font-bold leading-5 ${FONT_BODY} text-(--figma-bg-page)`}
        >
          <Mail size={16} strokeWidth={2} aria-hidden="true" /> Verify Email
        </span>
        <h1
          className={`mt-4 text-[28px] font-medium leading-9 ${FONT_DISPLAY} ${TEXT_PRIMARY}`}
        >
          Verify your email
        </h1>
        <p className={`mt-0.5 text-[16px] leading-6 ${FONT_BODY} ${TEXT_PRIMARY}/60`}>
          Please verify your email before signing in. Check your inbox for the
          verification link.
        </p>
      </div>

      {error && (
        <p
          role="alert"
          className={`mt-4 rounded-lg bg-red-50 px-3 py-2 text-[14px] leading-5 text-red-700 ${FONT_BODY}`}
        >
          {error}
        </p>
      )}

      {!resent ? (
        <>
          {email && (
            <p className={`mt-4 text-[14px] leading-5 ${FONT_BODY} ${TEXT_PRIMARY}/60`}>
              Resend the verification link to <strong>{email}</strong>?
            </p>
          )}
          <PrimaryButton
            type="button"
            onClick={handleResend}
            loading={resending}
            disabled={resending || !email.trim()}
          >
            {resending ? "Sending…" : "Resend verification email"}
          </PrimaryButton>
        </>
      ) : (
        <>
          <p
            className={`mt-4 rounded-lg bg-blue-50 px-3 py-2 text-[14px] leading-5 text-blue-700 ${FONT_BODY}`}
          >
            A new verification link was sent (if an account exists for that
            email). Check your inbox, then sign in.
          </p>
          <Link
            href="/sign-in"
            className={`mt-4 inline-block text-[14px] font-bold leading-5 ${FONT_BODY} text-(--figma-pink) no-underline hover:underline`}
          >
            Go to Sign In
          </Link>
        </>
      )}
    </AuthShell>
  );
}
