"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Lock, Unlock } from "lucide-react";

import {
  AuthShell,
  FONT_BODY,
  FONT_DISPLAY,
  OnboardingBack,
  PasswordField,
  PrimaryButton,
  SecondaryButton,
  TEXT_PRIMARY,
} from "@/app/components/onboarding/OnboardingParts";

const MIN_LENGTH = 8;

/* -------------------------------------------------------------------------- */
/*  Success screen (Figma frame 36: Password Reset Success)                    */
/* -------------------------------------------------------------------------- */

function SuccessScreen({ onBack }: { onBack: () => void }) {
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
      <div className="pt-2">
        <SecondaryButton onClick={onBack}>Back to Sign In</SecondaryButton>
      </div>
    </AuthShell>
  );
}

/* -------------------------------------------------------------------------- */
/*  Password form (link flow: token present from the emailed link)             */
/* -------------------------------------------------------------------------- */

function ResetPasswordForm({
  token,
  email,
  onBack,
}: {
  token: string;
  email: string;
  onBack: () => void;
}) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSuccess, setSuccess] = useState(false);
  const [checking, setChecking] = useState(true);
  const [tokenValid, setTokenValid] = useState(false);

  const tooShort = password.length > 0 && password.length < MIN_LENGTH;
  const mismatch = confirm.length > 0 && password !== confirm;
  const canSubmit =
    password.length >= MIN_LENGTH && password === confirm && !submitting;

  // Pre-validate the token on mount so an expired/invalid link shows the
  // "expired" state immediately instead of only after submitting a password.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(
          `/api/auth/verify-reset-token?token=${encodeURIComponent(token)}`,
        );
        const data = await res.json().catch(() => null);
        if (cancelled) return;
        setTokenValid(res.ok && data?.valid === true);
      } catch {
        if (!cancelled) setTokenValid(false);
      } finally {
        if (!cancelled) setChecking(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [token]);

  if (checking) {
    return (
      <AuthShell>
        <OnboardingBack onClick={onBack} />
        <div className="flex flex-1 flex-col items-center justify-center gap-4 py-16">
          <div
            className="h-10 w-10 animate-spin rounded-full border-4 border-(--figma-pink) border-t-transparent"
            role="status"
            aria-label="Checking link"
          />
          <p className={`text-[14px] leading-5 ${FONT_BODY} ${TEXT_PRIMARY}/60`}>
            Checking your link…
          </p>
        </div>
      </AuthShell>
    );
  }

  if (!tokenValid) {
    return (
      <AuthShell>
        <OnboardingBack href="/forgot-password" label="Back to forgot password" />
        <h1
          className={`mt-6 text-[22px] font-medium leading-[30px] ${FONT_DISPLAY} ${TEXT_PRIMARY}`}
        >
          Set a new password
        </h1>
        {email && (
          <p className={`mt-1 text-[14px] leading-5 ${FONT_BODY} ${TEXT_PRIMARY}/60`}>
            For <strong>{email}</strong>
          </p>
        )}
        <p className={`mt-2 text-[16px] leading-6 ${FONT_BODY} ${TEXT_PRIMARY}/70`}>
          Make it something you haven&apos;t used before.
        </p>
        <div className="mt-8 flex flex-1 flex-col gap-4">
          <p
            role="alert"
            className="rounded-lg bg-red-50 px-3 py-2 text-[14px] leading-5 text-red-700"
          >
            This reset link is invalid or has expired.
          </p>
          <div className="mt-auto pt-8">
            <PrimaryButton href="/forgot-password">
              Request a new link
            </PrimaryButton>
          </div>
        </div>
      </AuthShell>
    );
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!canSubmit) return;
    setError(null);
    setSubmitting(true);
    try {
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
          message ??
            "We couldn't reset your password. The link may have expired. Please request a new one.",
        );
        return;
      }

      setSuccess(true);
    } catch {
      setError("Something went wrong. Check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (isSuccess) return <SuccessScreen onBack={onBack} />;

  return (
    <AuthShell>
      <OnboardingBack onClick={onBack} />

      <h1
        className={`mt-6 text-[22px] font-medium leading-[30px] ${FONT_DISPLAY} ${TEXT_PRIMARY}`}
      >
        Set a new password
      </h1>
      {email && (
        <p className={`mt-1 text-[14px] leading-5 ${FONT_BODY} ${TEXT_PRIMARY}/60`}>
          For <strong>{email}</strong>
        </p>
      )}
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
          error={tooShort ? `Use at least ${MIN_LENGTH} characters.` : null}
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

/* -------------------------------------------------------------------------- */
/*  Check-your-email state (email present, no token)                          */
/* -------------------------------------------------------------------------- */

function CheckYourEmail({
  email,
  onBack,
}: {
  email: string;
  onBack: () => void;
}) {
  const [resending, setResending] = useState(false);
  const [resent, setResent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleResend = async () => {
    setError(null);
    setResending(true);
    try {
      // POST /auth/forgot-password re-issues a fresh reset link for the email.
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (!res.ok) {
        setError(
          "Couldn't resend the link. Please try again or check your spam.",
        );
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
      <OnboardingBack onClick={onBack} />

      <h1
        className={`mt-6 text-[22px] font-medium leading-[30px] ${FONT_DISPLAY} ${TEXT_PRIMARY}`}
      >
        Check your email
      </h1>
      <p className={`mt-2 text-[16px] leading-6 ${FONT_BODY} ${TEXT_PRIMARY}/70`}>
        We sent a reset link to <strong>{email}</strong>
      </p>

      <div className="mt-8 flex flex-1 flex-col gap-4">
        <p className={`text-[14px] leading-5 ${FONT_BODY} ${TEXT_PRIMARY}/60`}>
          Open the link in your email to set a new password. The link expires
          in 1 hour.
        </p>

        {error && (
          <p
            role="alert"
            className="rounded-lg bg-red-50 px-3 py-2 text-[14px] leading-5 text-red-700"
          >
            {error}
          </p>
        )}

        {resent ? (
          <p className={`text-[14px] leading-5 ${FONT_BODY} ${TEXT_PRIMARY}/60`}>
            New link sent. Check your inbox (and spam).
          </p>
        ) : (
          <button
            type="button"
            onClick={handleResend}
            disabled={resending}
            className={`self-start text-[14px] leading-5 ${FONT_BODY} ${TEXT_PRIMARY} hover:underline disabled:cursor-not-allowed disabled:opacity-50`}
          >
            {resending ? "Sending…" : "Didn't get it? Resend"}
          </button>
        )}

        <div className="mt-auto pt-8">
          <PrimaryButton href="/sign-in">Back to Sign In</PrimaryButton>
        </div>
      </div>
    </AuthShell>
  );
}

/* -------------------------------------------------------------------------- */
/*  Invalid/expired (neither token nor email)                                  */
/* -------------------------------------------------------------------------- */

function InvalidResetLink({ onBack }: { onBack: () => void }) {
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
      <div className="mt-8 flex flex-1 flex-col gap-4">
        <p
          role="alert"
          className="rounded-lg bg-red-50 px-3 py-2 text-[14px] leading-5 text-red-700"
        >
          This reset link is invalid or has expired.
        </p>
        <div className="mt-auto pt-8">
          <PrimaryButton href="/forgot-password">Request a new link</PrimaryButton>
        </div>
      </div>
    </AuthShell>
  );
}

/* -------------------------------------------------------------------------- */
/*  Page                                                                      */
/* -------------------------------------------------------------------------- */

function ResetPasswordPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const email = searchParams.get("email") ?? "";

  const onBack = () => {
    if (token) {
      router.back();
    } else {
      router.push("/forgot-password");
    }
  };

  if (token) {
    return <ResetPasswordForm token={token} email={email} onBack={onBack} />;
  }

  if (email) {
    return <CheckYourEmail email={email} onBack={onBack} />;
  }

  return <InvalidResetLink onBack={onBack} />;
}

// useSearchParams needs a Suspense boundary or `next build` fails
export default function ResetPasswordPage() {
  return (
    <Suspense fallback={null}>
      <ResetPasswordPageContent />
    </Suspense>
  );
}
