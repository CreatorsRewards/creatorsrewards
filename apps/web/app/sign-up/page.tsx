"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";
import {
  SiGoogle,
  SiYoutube,
  SiInstagram,
  SiX,
  SiTiktok,
  SiSnapchat,
} from "react-icons/si";
import type { IconType } from "react-icons";

import { CategoryPill } from "@/app/components/creator/CreatorPrimitives";
import {
  AuthShell,
  FONT_BODY,
  FONT_DISPLAY,
  FormField,
  OnboardingBack,
  PasswordField,
  PrimaryButton,
  TEXT_PRIMARY,
} from "@/app/components/onboarding/OnboardingParts";

// Keep exporting this: the sign-in page imports it
export type Provider =
  | "google"
  | "tiktok"
  | "facebook"
  | "instagram"
  | "youtube"
  | "x"
  | "snapchat";

type SignUpRole = "UGC_CREATOR" | "BRAND";

/* -------------------------------------------------------------------------- */
/*  Config                                                                    */
/* -------------------------------------------------------------------------- */

const ROLE_OPTIONS: {
  value: SignUpRole;
  emoji: string;
  title: string;
  description: string;
  chips: string[];
  iconBg: string;
}[] = [
  {
    value: "UGC_CREATOR",
    emoji: "🎬",
    title: "I'm a Creator",
    description:
      "Find campaigns, create content and earn from your performance.",
    chips: ["UGC", "Clippers", "Micro", "Nano"],
    iconBg: "bg-(--figma-growth-pill)",
  },
  {
    value: "BRAND",
    emoji: "🏢",
    title: "I'm a Brand",
    description: "Launch campaigns, work with creators and grow your reach.",
    chips: ["Beauty", "FMCG", "Fintech", "Lifestyle"],
    iconBg: "bg-(--figma-verification-bg)",
  },
];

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

/* -------------------------------------------------------------------------- */
/*  Page                                                                      */
/* -------------------------------------------------------------------------- */

export default function SignUpPage() {
  const router = useRouter();

  const [role, setRole] = useState<SignUpRole>("UGC_CREATOR");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const phoneDigits = phone.replace(/\D/g, "");
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const canSubmit =
    fullName.trim().length > 0 &&
    emailOk &&
    phoneDigits.length >= 7 &&
    password.length >= 8 &&
    !submitting;

  const handleOAuthSignUp = (provider: Provider) => {
    // OAuth uses the same endpoint for login and registration, and needs a
    // full browser navigation, not fetch.
    window.location.href = `/api/auth/${provider}`;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!canSubmit) return;
    setError(null);
    setSubmitting(true);

    try {
      // The proxy route forwards to NestJS POST /auth/register
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // Keys must match your NestJS RegisterDto
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          password,
          role,
        }),
      });
      const data = await res.json().catch(() => null);

      if (!res.ok) {
        const message = Array.isArray(data?.message)
          ? data.message.join(", ")
          : data?.message;
        setError(message ?? "We couldn't create your account. Try again.");
        return;
      }

      // Registration no longer issues a JWT. The user must verify their email
      // before signing in. Send them to sign-in with a confirmation hint.
      router.push(`/sign-in?registered=1`);
    } catch {
      setError("Something went wrong. Check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell>
      <OnboardingBack onClick={() => router.back()} />

      <h1
        className={`mt-6 text-[28px] font-medium leading-9 ${FONT_DISPLAY} ${TEXT_PRIMARY}`}
      >
        Let&apos;s get you set up
      </h1>

      <form onSubmit={handleSubmit} className="mt-6 flex flex-1 flex-col gap-4">
        {error && (
          <p
            role="alert"
            className="rounded-lg bg-red-50 px-3 py-2 text-[14px] leading-5 text-red-700"
          >
            {error}
          </p>
        )}

        {/* Role */}
        <div>
          <p className={`mb-2 text-[14px] leading-5 ${FONT_BODY} ${TEXT_PRIMARY}`}>
            How do you want to use CreatorsRewards?
          </p>
          <div
            role="radiogroup"
            aria-label="Account type"
            className="flex flex-col gap-3"
          >
            {ROLE_OPTIONS.map((option) => {
              const selected = role === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setRole(option.value)}
                  className={`relative rounded-2xl border p-4 text-left transition-colors ${
                    selected
                      ? "border-transparent bg-(--figma-pink)"
                      : "border-black/10 bg-(--figma-bg-page) hover:bg-white"
                  }`}
                >
                  {selected && (
                    <span className="absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded-full bg-(--figma-bg-page) text-(--figma-text-primary)">
                      <Check size={12} strokeWidth={3} aria-hidden="true" />
                    </span>
                  )}
                  <span className="flex items-start gap-3">
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[16px] ${
                        selected ? "bg-(--figma-bg-page)" : option.iconBg
                      }`}
                    >
                      {option.emoji}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span
                        className={`block text-[16px] font-bold leading-6 ${FONT_BODY} ${TEXT_PRIMARY}`}
                      >
                        {option.title}
                      </span>
                      <span
                        className={`mt-0.5 block text-[14px] leading-5 ${FONT_BODY} ${TEXT_PRIMARY}/60`}
                      >
                        {option.description}
                      </span>
                    </span>
                  </span>
                  <span className="mt-3 flex flex-wrap gap-2">
                    {option.chips.map((chip) => (
                      <CategoryPill key={chip} label={chip} />
                    ))}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Details */}
        <FormField
          id="fullName"
          label="Full Name"
          placeholder="Amara Okafor"
          autoComplete="name"
          value={fullName}
          onChange={setFullName}
        />
        <FormField
          id="email"
          label="EMAIL"
          type="email"
          inputMode="email"
          placeholder="amara@email.com"
          autoComplete="email"
          value={email}
          onChange={setEmail}
        />
        <FormField
          id="phone"
          label="PHONE NUMBER"
          type="tel"
          inputMode="tel"
          placeholder="+234 800 000 0000"
          autoComplete="tel"
          value={phone}
          onChange={setPhone}
        />
        <PasswordField
          id="password"
          label="PASSWORD"
          placeholder="Create a strong password"
          autoComplete="new-password"
          value={password}
          onChange={setPassword}
        />

        <div className="mt-auto pt-2">
          <PrimaryButton type="submit" disabled={!canSubmit} loading={submitting}>
            Continue
          </PrimaryButton>
        </div>
      </form>

      <p
        className={`mt-4 text-center text-[14px] leading-5 ${FONT_BODY} ${TEXT_PRIMARY}/60`}
      >
        Already have an account?{" "}
        <Link
          href="/sign-in"
          className="font-bold text-(--figma-pink) no-underline hover:opacity-80"
        >
          Sign in
        </Link>
      </p>

      {/* OAuth: keep provider sign-up alongside email + password */}
      <div className="mt-6">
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
              onClick={() => handleOAuthSignUp(provider)}
            >
              <Icon size={18} color={color} /> {label}
            </button>
          ))}
        </div>
      </div>
    </AuthShell>
  );
}
