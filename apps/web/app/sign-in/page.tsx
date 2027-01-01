"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Mail } from "lucide-react";
import {
  SiGoogle,
  SiYoutube,
  SiInstagram,
  SiX,
  SiTiktok,
  SiSnapchat,
} from "react-icons/si";
import type { IconType } from "react-icons";
// `import type` so the page file isn't pulled in at runtime. Better still,
// move `Provider` to a shared types file and import it from there.
import type { Provider } from "../sign-up/page";
import { ROLE_DASHBOARD_MAP } from "@/proxy";

import {
  AuthShell,
  FONT_BODY,
  FONT_DISPLAY,
  FormField,
  PasswordField,
  PrimaryButton,
  TEXT_PRIMARY,
} from "@/app/components/onboarding/OnboardingParts";

// useSearchParams() requires a Suspense boundary during static prerendering
// in Next.js 16. Extract it into a child component so the rest of the page
// can prerender without blocking.
function RegisteredNotice() {
  const searchParams = useSearchParams();
  const registered = searchParams.get("registered") === "1";
  if (!registered) return null;
  return (
    <p
      className={`mt-4 rounded-lg bg-blue-50 px-3 py-2 text-[14px] leading-5 text-blue-700 ${FONT_BODY}`}
    >
      Account created. Check your inbox to verify your email, then sign in
      here.
    </p>
  );
}

// Add, remove or reorder providers here
const OAUTH_PROVIDERS: {
  provider: Provider;
  label: string;
  icon: IconType;
  color: string;
}[] = [
  { provider: "google", label: "Google", icon: SiGoogle, color: "#4285F4" },
  { provider: "youtube", label: "YouTube", icon: SiYoutube, color: "#FF0000" },
  {
    provider: "instagram",
    label: "Instagram",
    icon: SiInstagram,
    color: "#E4405F",
  },
  { provider: "x", label: "X", icon: SiX, color: "#000000" },
  { provider: "tiktok", label: "TikTok", icon: SiTiktok, color: "#000000" },
  {
    provider: "snapchat",
    label: "Snapchat",
    icon: SiSnapchat,
    color: "#FFFC00",
  },
];

export default function SignInPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleOAuthSignIn = (provider: Provider) => {
    // OAuth needs a full browser navigation, not fetch. The Next.js proxy
    // (/api/auth/:provider) forwards to NestJS.
    window.location.href = `/api/auth/${provider}`;
  };

  const handleCredentialsSignIn = async (
    e: React.FormEvent<HTMLFormElement>,
  ) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      // The proxy route forwards to NestJS POST /auth/signin
      const res = await fetch("/api/auth/signin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await res.json().catch(() => null);

      if (!res.ok) {
        const message = Array.isArray(data?.message)
          ? data.message.join(", ")
          : data?.message;

        // When the email isn't verified yet, send the user to a dedicated page
        // where they can resend the verification link instead of showing the
        // error inline.
        if (/please verify your email/i.test(message ?? "")) {
          router.push(
            `/verify-email?email=${encodeURIComponent(email.trim())}`,
          );
          return;
        }

        setError(message ?? "Incorrect email or password.");
        return;
      }

      // Don't log or store the token here. Have the proxy route set it as an
      // HTTP-only cookie instead, so page scripts can never read it.
      const destination = data?.mustChangePassword
        ? "/change-password"
        : ROLE_DASHBOARD_MAP[data.role] || "/brand";

      router.push(destination);
    } catch {
      setError("Something went wrong. Check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell>
      <Link
        href="/"
        className={`flex items-center gap-1.5 self-start text-[14px] leading-5 ${FONT_BODY} ${TEXT_PRIMARY}/60 no-underline transition-colors hover:text-(--figma-text-primary)`}
      >
        <ArrowLeft size={16} strokeWidth={2} aria-hidden="true" /> Back to Site
      </Link>

      <div className="mt-4">
        <span
          className={`inline-flex h-10 items-center gap-1.5 rounded-2xl bg-(--figma-pink) px-3.5 text-[14px] font-bold leading-5 ${FONT_BODY} text-(--figma-bg-page)`}
        >
          <span aria-hidden="true">👋</span> Good to see you again
        </span>
        <h1
          className={`mt-4 text-[28px] font-medium leading-9 ${FONT_DISPLAY} ${TEXT_PRIMARY}`}
        >
          Welcome back
        </h1>
        <p className={`mt-0.5 text-[16px] leading-6 ${FONT_BODY} ${TEXT_PRIMARY}/60`}>
          Log in to keep earning
        </p>
      </div>

      <Suspense fallback={null}>
        <RegisteredNotice />
      </Suspense>

      <form
        onSubmit={handleCredentialsSignIn}
        className="mt-6 flex flex-1 flex-col gap-4"
      >
        {error && (
          <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-[14px] leading-5 text-red-700">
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

        <PasswordField
          id="password"
          label="PASSWORD"
          autoComplete="current-password"
          placeholder="••••••••••••"
          value={password}
          onChange={setPassword}
        />

        <Link
          href="/forgot-password"
          className={`self-end text-[16px] font-bold leading-5 ${FONT_BODY} text-(--figma-pink) no-underline hover:opacity-80`}
        >
          Forgot password?
        </Link>

        <PrimaryButton
          type="submit"
          loading={submitting}
          disabled={!email.trim() || !password}
        >
          Log In
        </PrimaryButton>
      </form>

      <p
        className={`mt-4 text-center text-[16px] font-bold leading-6 ${FONT_BODY} text-(--figma-pink)`}
      >
        Don&apos;t have an account?{" "}
        <Link href="/sign-up" className="no-underline hover:opacity-80">
          Sign Up
        </Link>
      </p>

      {/* OAuth: keep provider sign-in alongside email + password */}
      <div className="mt-8">
        <div className="flex items-center gap-3">
          <div className="h-px flex-1 bg-black/10" />
          <span
            className={`text-[12px] uppercase tracking-wider ${FONT_BODY} ${TEXT_PRIMARY}/50`}
          >
            Or continue with
          </span>
          <div className="h-px flex-1 bg-black/10" />
        </div>
        <div className="mt-3 grid grid-cols-2 gap-3">
          {OAUTH_PROVIDERS.map(({ provider, label, icon: Icon, color }) => (
            <button
              key={provider}
              type="button"
              className="btn-ghost w-full"
              onClick={() => handleOAuthSignIn(provider)}
            >
              <Icon size={18} color={color} /> {label}
            </button>
          ))}
        </div>
      </div>
    </AuthShell>
  );
}
