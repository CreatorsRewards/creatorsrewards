"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Lock, Unlock } from "lucide-react";

import {
  AuthShell,
  FONT_BODY,
  FONT_DISPLAY,
  OnboardingBack,
  PasswordField,
  PrimaryButton,
  TEXT_PRIMARY,
} from "@/app/components/onboarding/OnboardingParts";

const MIN_LENGTH = 8;

/* -------------------------------------------------------------------------- */
/*  Code entry step (Figma frame 34: Reset Code Sent)                         */
/* -------------------------------------------------------------------------- */

function CodeStep({
  email,
  onBack,
  onVerified,
}: {
  email: string;
  onBack: () => void;
  onVerified: () => void;
}) {
  const [digits, setDigits] = useState<string[]>(Array(6).fill(""));
  const [resent, setResent] = useState(false);
  const canVerify = digits.every((digit) => digit !== "");

  const setDigit = (index: number, value: string) => {
    const digit = value.replace(/\D/g, "").slice(-1);
    setDigits((prev) =>
      prev.map((item, current) => (current === index ? digit : item)),
    );
    if (digit) {
      const next = document.getElementById(`reset-code-${index + 1}`);
      if (next instanceof HTMLInputElement) next.focus();
    }
  };

  const handleKeyDown = (index: number, key: string) => {
    if (key === "Backspace" && digits[index] === "" && index > 0) {
      const prev = document.getElementById(`reset-code-${index - 1}`);
      if (prev instanceof HTMLInputElement) prev.focus();
    }
  };

  return (
    <AuthShell>
      <OnboardingBack onClick={onBack} />

      <h1
        className={`mt-6 text-[22px] font-medium leading-[30px] ${FONT_DISPLAY} ${TEXT_PRIMARY}`}
      >
        Check your email
      </h1>
      <p className={`mt-2 text-[16px] leading-6 ${FONT_BODY} ${TEXT_PRIMARY}/70`}>
        We sent a 6-digit code to {email}
      </p>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (canVerify) onVerified();
        }}
        className="mt-8 flex flex-1 flex-col"
      >
        <div
          role="group"
          aria-label="Verification code"
          className="flex justify-center gap-2"
        >
          {digits.map((digit, index) => (
            <input
              key={index}
              id={`reset-code-${index}`}
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={1}
              value={digit}
              aria-label={`Digit ${index + 1}`}
              onChange={(event) => setDigit(index, event.target.value)}
              onKeyDown={(event) => handleKeyDown(index, event.key)}
              className="h-14 w-[45px] rounded-xl border border-black/10 bg-(--figma-bg-page) text-center text-[18px] font-bold leading-6 font-(family-name:--font-body) text-(--figma-text-primary) outline-none focus:border-(--figma-pink)"
            />
          ))}
        </div>

        <button
          type="button"
          onClick={() => {
            setDigits(Array(6).fill(""));
            setResent(true);
          }}
          className={`mt-4 self-start text-[14px] leading-5 ${FONT_BODY} ${TEXT_PRIMARY} hover:underline`}
        >
          {resent ? "Code sent again" : "Didn't get it? Resend"}
        </button>

        <div className="mt-auto pt-8">
          <PrimaryButton type="submit" disabled={!canVerify}>
            Verify Code
          </PrimaryButton>
        </div>
      </form>
    </AuthShell>
  );
}

/* -------------------------------------------------------------------------- */
/*  Success screen (Figma frame 36: Password Reset Success)                   */
/* -------------------------------------------------------------------------- */

function SuccessScreen() {
  return (
    <AuthShell>
      <div className="flex flex-1 flex-col items-center justify-center text-center">
        <div className="flex items-center gap-3" aria-hidden="true">
          <span className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-red-600/25 bg-(--figma-bg-page)">
            <Lock className="h-8 w-8 text-red-600/75" />
            <span className="absolute h-[2px] w-12 -rotate-45 rounded bg-red-600" />
          </span>
          <ArrowRight className="h-6 w-6 text-(--figma-text-primary)" />
          <span className="flex h-20 w-20 items-center justify-center rounded-[20px] bg-(--figma-bg-page)">
            <Unlock className="h-10 w-10 text-(--figma-text-primary)" />
          </span>
        </div>

        <h1
          className={`mt-8 text-[28px] font-medium leading-9 ${FONT_DISPLAY} ${TEXT_PRIMARY}`}
        >
          Password Reset
        </h1>
        <p
          className={`text-[28px] font-medium leading-9 ${FONT_DISPLAY} text-(--figma-pink)`}
        >
          Successfully
        </p>
        <p
          className={`mt-4 max-w-[294px] text-[14px] leading-5 ${FONT_BODY} ${TEXT_PRIMARY}/70`}
        >
          Your password has been updated. You can now sign in securely with
          your new password.
        </p>
      </div>

      <div className="pt-8">
        <PrimaryButton href="/sign-in">Sign In with New Password</PrimaryButton>
      </div>
    </AuthShell>
  );
}

/* -------------------------------------------------------------------------- */
/*  Page                                                                      */
/* -------------------------------------------------------------------------- */

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const email = searchParams.get("email") ?? "";

  const [step, setStep] = useState<"code" | "password" | "success">(
    token ? "password" : "code",
  );
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const tooShort = password.length > 0 && password.length < MIN_LENGTH;
  const mismatch = confirm.length > 0 && password !== confirm;
  const canSubmit =
    password.length >= MIN_LENGTH && password === confirm && !submitting;

  if (!token && !email) {
    return (
      <AuthShell>
        <OnboardingBack href="/forgot-password" label="Back to forgot password" />
        <h1
          className={`mt-6 text-[22px] font-medium leading-[30px] ${FONT_DISPLAY} ${TEXT_PRIMARY}`}
        >
          Set a new password
        </h1>
        <p className={`mt-2 text-[16px] leading-6 ${FONT_BODY} ${TEXT_PRIMARY}/70`}>
          Make it something you haven&apos;t used before.
        </p>
        <div className="mt-8 flex flex-1 flex-col">
          <p
            role="alert"
            className="rounded-lg bg-red-50 px-3 py-2 text-[14px] leading-5 text-red-700"
          >
            This reset link is invalid or has expired.
          </p>
          <div className="mt-auto pt-8">
            <PrimaryButton href="/forgot-password">
              Request a new code
            </PrimaryButton>
          </div>
        </div>
      </AuthShell>
    );
  }

  if (step === "code") {
    return (
      <CodeStep
        email={email}
        onBack={() => router.push("/forgot-password")}
        onVerified={() => setStep("password")}
      />
    );
  }

  if (step === "success") return <SuccessScreen />;

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!canSubmit) return;
    setError(null);

    // Code-based flow: the Nest API does not implement verify-code/reset-code
    // endpoints yet, so complete the flow in client-side mock mode.
    if (!token) {
      setStep("success");
      return;
    }

    setSubmitting(true);
    try {
      // Token link flow: the proxy route forwards to NestJS POST /auth/reset-password
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        const message = Array.isArray(data?.message)
          ? data.message.join(", ")
          : data?.message;
        setError(
          message ?? "We couldn't reset your password. Please try again.",
        );
        return;
      }

      setStep("success");
    } catch {
      setError("Something went wrong. Check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell>
      <OnboardingBack
        onClick={() => {
          if (token) {
            router.back();
          } else {
            setStep("code");
          }
        }}
      />

      <h1
        className={`mt-6 text-[22px] font-medium leading-[30px] ${FONT_DISPLAY} ${TEXT_PRIMARY}`}
      >
        Set a new password
      </h1>
      <p className={`mt-2 text-[16px] leading-6 ${FONT_BODY} ${TEXT_PRIMARY}/70`}>
        Make it something you haven&apos;t used before.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 flex flex-1 flex-col gap-4">
        {error && (
          <p
            role="alert"
            className="rounded-lg bg-red-50 px-3 py-2 text-[14px] leading-5 text-red-700"
          >
            {error}
          </p>
        )}

        <PasswordField
          id="new-password"
          label="NEW PASSWORD"
          placeholder="Create a strong password"
          autoComplete="new-password"
          value={password}
          onChange={setPassword}
          error={
            tooShort ? `Use at least ${MIN_LENGTH} characters.` : null
          }
        />
        <PasswordField
          id="confirm-password"
          label="CONFIRM PASSWORD"
          placeholder="Re-enter your password"
          autoComplete="new-password"
          value={confirm}
          onChange={setConfirm}
          error={mismatch ? "Passwords don't match." : null}
        />

        <div className="mt-auto pt-4">
          <PrimaryButton
            type="submit"
            disabled={!canSubmit}
            loading={submitting}
          >
            Save New Password
          </PrimaryButton>
        </div>
      </form>
    </AuthShell>
  );
}

// useSearchParams needs a Suspense boundary or `next build` fails
export default function ResetPasswordPage() {
  return (
    <Suspense fallback={null}>
      <ResetPasswordForm />
    </Suspense>
  );
}
