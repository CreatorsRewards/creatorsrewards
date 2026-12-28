"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import {
  AtSign,
  Camera,
  Check,
  Clapperboard,
  Hourglass,
  KeyRound,
  Lock,
  Mail,
  Music,
  Plus,
  ShieldX,
  Smartphone,
  Sparkles,
  UploadCloud,
  UserRound,
  Video,
} from "lucide-react";

import { CategoryPill, StatusBadge } from "@/app/components/creator/CreatorPrimitives";
import {
  readOnboardingDraft,
  saveOnboardingDraft,
} from "@/lib/onboarding-draft";
import {
  AuthShell,
  FONT_BODY,
  FONT_DISPLAY,
  FormField,
  LABEL,
  OnboardingBack,
  PasswordField,
  PrimaryButton,
  SecondaryButton,
  SkipButton,
  StepHeader,
  TEXT_PRIMARY,
  UploadBox,
} from "./OnboardingParts";

/* -------------------------------------------------------------------------- */
/*  01 - Splash screen                                                        */
/* -------------------------------------------------------------------------- */

export function SplashScreen() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-(--figma-pink)">
      <span
        className="pointer-events-none absolute -top-24 left-1/2 h-[360px] w-[360px] -translate-x-1/2 rounded-full bg-(--figma-bg-page)/10"
        aria-hidden="true"
      />
      <span
        className="pointer-events-none absolute -bottom-48 -left-10 h-[420px] w-[420px] rounded-full bg-(--figma-text-primary)/10"
        aria-hidden="true"
      />
      <span
        className="pointer-events-none absolute right-6 top-[440px] h-[140px] w-[140px] rounded-full border border-(--figma-bg-page)/20"
        aria-hidden="true"
      />

      <div className="relative mx-auto flex min-h-screen w-full max-w-[390px] flex-col items-center justify-center px-6 text-center">
        <span className="flex h-40 w-40 items-center justify-center rounded-full bg-(--figma-bg-page)/15">
          <span className="flex h-24 w-24 items-center justify-center rounded-full bg-(--figma-bg-page) text-(--figma-text-primary)">
            <Sparkles className="h-12 w-12" aria-hidden="true" />
          </span>
        </span>
        <h1 className={`mt-6 text-[28px] font-bold leading-9 ${FONT_DISPLAY} ${TEXT_PRIMARY}`}>
          CreatorsRewards™
        </h1>
        <p className={`mt-1 text-[14px] leading-5 ${FONT_BODY} ${TEXT_PRIMARY}/60`}>
          CREATE · CLIP · GET REWARDED
        </p>
      </div>

      <span
        className={`absolute bottom-16 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-(--figma-bg-page) px-4 py-1.5 text-[14px] font-bold leading-5 ${FONT_BODY} ${TEXT_PRIMARY}`}
      >
        LIVE IN NIGERIA 🇳🇬
      </span>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  02 - Welcome / value prop                                                 */
/* -------------------------------------------------------------------------- */

function PreviewTile({
  className,
  title,
  tag,
  price,
  icon,
}: {
  className?: string;
  title: string;
  tag: string;
  price: string;
  icon: ReactNode;
}) {
  return (
    <div
      className={`w-[155px] rounded-2xl bg-(--figma-pink) p-4 ${className ?? ""}`}
    >
      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-(--figma-bg-page) text-(--figma-text-primary)">
        {icon}
      </span>
      <p className={`mt-3 text-[14px] font-bold leading-5 ${FONT_BODY} ${TEXT_PRIMARY}`}>
        {title}
      </p>
      <div className="mt-2 flex items-center justify-between gap-2">
        <CategoryPill label={tag} />
        <span className={`text-[14px] font-bold leading-5 ${FONT_BODY} ${TEXT_PRIMARY}`}>
          {price}
        </span>
      </div>
    </div>
  );
}

export function WelcomeScreen() {
  return (
    <div className="min-h-screen bg-(--figma-growth-pill)">
      <div className="mx-auto flex min-h-screen w-full max-w-[390px] flex-col px-6 pb-10 pt-8">
        <div className="relative h-[250px]">
          <PreviewTile
            className="absolute left-0 top-0"
            title="GlowSkin Campaign"
            tag="UGC"
            price="₦32,500"
            icon={<Clapperboard className="h-[18px] w-[18px]" aria-hidden="true" />}
          />
          <PreviewTile
            className="absolute right-0 top-7"
            title="TechVault App"
            tag="Tech"
            price="₦18,000"
            icon={<Smartphone className="h-[18px] w-[18px]" aria-hidden="true" />}
          />
          <div className="absolute left-1/2 top-[176px] flex w-[150px] -translate-x-1/2 flex-col rounded-xl bg-(--figma-text-primary) px-3 py-2">
            <span className={`flex items-center gap-1 text-[16px] font-bold leading-6 ${FONT_BODY}`}>
              <span aria-hidden="true">✨</span>
              <span className="text-(--figma-pink)">₦128,450</span>
            </span>
            <span className={`text-[14px] leading-5 ${FONT_BODY} text-(--figma-bg-page)/60`}>
              earned this month
            </span>
          </div>
        </div>

        <div className="mt-4">
          <h1 className={`text-[36px] font-bold leading-[44px] ${FONT_DISPLAY} ${TEXT_PRIMARY}`}>
            Create. Clip.
            <br />
            <span className="relative inline-block">
              <span
                className="absolute inset-0 rounded-lg bg-(--figma-pink)"
                aria-hidden="true"
              />
              <span className="relative px-1">Get Rewarded.</span>
            </span>
          </h1>
          <p className={`mt-4 max-w-[294px] text-[16px] leading-6 ${FONT_BODY} ${TEXT_PRIMARY}/60`}>
            Discover brand campaigns, create content, and earn rewards based on
            your actual performance. Africa&apos;s creator economy, built for
            you.
          </p>
        </div>

        <div className="mt-auto space-y-3 pt-8">
          <PrimaryButton href="/onboarding/role">Get Started</PrimaryButton>
          <SecondaryButton href="/sign-in">
            I already have an account
          </SecondaryButton>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  03 - Role selection                                                       */
/* -------------------------------------------------------------------------- */

const ROLE_OPTIONS = [
  {
    id: "creator" as const,
    title: "I'm a Creator",
    description:
      "Find campaigns, create content and earn from your performance.",
    chips: ["UGC", "Clippers", "Micro", "Nano"],
    emoji: "🎬",
    iconBg: "bg-(--figma-growth-pill)",
  },
  {
    id: "brand" as const,
    title: "I'm a Brand",
    description: "Launch campaigns, work with creators and grow your reach.",
    chips: ["Beauty", "FMCG", "Fintech", "Lifestyle"],
    emoji: "🏢",
    iconBg: "bg-(--figma-verification-bg)",
  },
];

export function RoleStep() {
  const router = useRouter();
  const [selected, setSelected] = useState<"creator" | "brand" | null>(null);

  const continueToNext = () => {
    if (!selected) return;
    saveOnboardingDraft({ role: selected });
    router.push(selected === "creator" ? "/onboarding/creator" : "/sign-up");
  };

  return (
    <AuthShell>
      <div className="flex items-start justify-between gap-3">
        <OnboardingBack href="/onboarding" />
        <span className={`pt-0.5 text-[14px] leading-5 ${FONT_BODY} ${TEXT_PRIMARY}/50`}>
          {selected ? "STEP 2 OF 2" : "STEP 1 OF 2"}
        </span>
      </div>

      <h1 className={`mt-6 text-[28px] font-medium leading-9 ${FONT_DISPLAY} ${TEXT_PRIMARY}`}>
        How do you want to use
        <br />
        <span className="relative inline-block">
          <span
            className="absolute inset-0 rounded-lg bg-(--figma-pink)"
            aria-hidden="true"
          />
          <span className="relative px-1">CreatorsRewards?</span>
        </span>
      </h1>

      <div
        role="radiogroup"
        aria-label="How do you want to use CreatorsRewards?"
        className="mt-6 flex flex-col gap-4"
      >
        {ROLE_OPTIONS.map((option) => {
          const isSelected = selected === option.id;
          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => setSelected(option.id)}
              className={`rounded-2xl border p-4 text-left transition-colors ${
                isSelected
                  ? "border-transparent bg-(--figma-pink)"
                  : "border-black/10 bg-(--figma-bg-page) hover:bg-white"
              }`}
            >
              <span className="flex items-start gap-3">
                <span
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[18px] ${
                    isSelected ? "bg-(--figma-bg-page)" : option.iconBg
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
                    className={`mt-0.5 block text-[16px] font-bold leading-6 ${FONT_BODY} ${TEXT_PRIMARY}/60`}
                  >
                    {option.description}
                  </span>
                </span>
              </span>
              <span className="mt-3 flex flex-wrap gap-3">
                {option.chips.map((chip) => (
                  <CategoryPill key={chip} label={chip} />
                ))}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-auto pt-8">
        <PrimaryButton disabled={!selected} onClick={continueToNext}>
          Continue
        </PrimaryButton>
      </div>
    </AuthShell>
  );
}

/* -------------------------------------------------------------------------- */
/*  04 - Creator sign up (step 1/6)                                           */
/* -------------------------------------------------------------------------- */

export function CreatorSignUpStep() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");

  const phoneDigits = phone.replace(/\D/g, "");
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const canContinue =
    fullName.trim().length > 0 &&
    emailOk &&
    phoneDigits.length >= 7 &&
    password.length >= 8;

  const goNext = () => {
    saveOnboardingDraft({
      name: fullName.trim() || undefined,
      email: email.trim() || undefined,
      phone: phone.trim() || undefined,
    });
    router.push("/onboarding/creator/type");
  };

  return (
    <AuthShell>
      <StepHeader
        step={1}
        total={6}
        title="Let's get you set up"
        backHref="/onboarding/role"
      />

      <div className="mt-6 flex flex-col gap-4">
        <FormField
          id="onboarding-full-name"
          label="Full Name"
          placeholder="Amara Okafor"
          autoComplete="name"
          value={fullName}
          onChange={setFullName}
        />
        <FormField
          id="onboarding-email"
          label="EMAIL"
          type="email"
          inputMode="email"
          placeholder="amara@email.com"
          autoComplete="email"
          value={email}
          onChange={setEmail}
        />
        <FormField
          id="onboarding-phone"
          label="PHONE NUMBER"
          type="tel"
          inputMode="tel"
          placeholder="+234 800 000 0000"
          autoComplete="tel"
          value={phone}
          onChange={setPhone}
        />
        <PasswordField
          id="onboarding-password"
          label="PASSWORD"
          placeholder="Create a strong password"
          autoComplete="new-password"
          value={password}
          onChange={setPassword}
        />
      </div>

      <div className="mt-auto flex flex-col gap-1 pt-8">
        <PrimaryButton disabled={!canContinue} onClick={goNext}>
          Continue
        </PrimaryButton>
        <SkipButton onClick={goNext} />
      </div>
    </AuthShell>
  );
}

/* -------------------------------------------------------------------------- */
/*  05 - Creator type (step 2/6)                                              */
/* -------------------------------------------------------------------------- */

const CREATOR_TYPES = [
  {
    id: "ugc",
    title: "UGC Creator",
    description: "Authentic product videos",
    emoji: "🎬",
    iconBg: "bg-(--figma-growth-pill)",
  },
  {
    id: "clipper",
    title: "Clipper",
    description: "Remix & highlight content",
    emoji: "✂️",
    iconBg: "bg-(--figma-verification-bg)",
  },
  {
    id: "micro",
    title: "Micro Influencer",
    description: "10K–100K audience",
    emoji: "📣",
    iconBg: "bg-(--figma-brand-icon-bg)",
  },
  {
    id: "nano",
    title: "Nano Influencer",
    description: "1K–10K engaged community",
    emoji: "🌱",
    iconBg: "bg-(--figma-brand-icon-bg)",
  },
];

export function CreatorTypeStep() {
  const router = useRouter();
  const [selected, setSelected] = useState<string | null>(null);

  const goNext = () => {
    saveOnboardingDraft({ creatorType: selected ?? undefined });
    router.push("/onboarding/creator/niches");
  };

  return (
    <AuthShell>
      <StepHeader
        step={2}
        total={6}
        title="What kind of creator are you?"
        backHref="/onboarding/creator"
      />

      <div
        role="radiogroup"
        aria-label="Creator type"
        className="mt-6 grid grid-cols-2 gap-4"
      >
        {CREATOR_TYPES.map((type) => {
          const isSelected = selected === type.id;
          return (
            <button
              key={type.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => setSelected(type.id)}
              className={`relative flex min-h-[163px] flex-col rounded-2xl border p-4 text-left transition-colors ${
                isSelected
                  ? "border-transparent bg-(--figma-pink)"
                  : "border-black/10 bg-(--figma-bg-page) hover:bg-white"
              }`}
            >
              {isSelected && (
                <span className="absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded-full bg-(--figma-bg-page) text-(--figma-text-primary)">
                  <Check size={12} strokeWidth={3} aria-hidden="true" />
                </span>
              )}
              <span
                className={`flex h-10 w-10 items-center justify-center rounded-full text-[16px] ${type.iconBg}`}
              >
                {type.emoji}
              </span>
              <span
                className={`mt-4 text-[16px] font-bold leading-6 ${FONT_BODY} ${TEXT_PRIMARY}`}
              >
                {type.title}
              </span>
              <span
                className={`mt-0.5 text-[14px] leading-5 ${FONT_BODY} ${TEXT_PRIMARY}/60`}
              >
                {type.description}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-auto flex flex-col gap-1 pt-8">
        <PrimaryButton disabled={!selected} onClick={goNext}>
          Continue
        </PrimaryButton>
        <SkipButton onClick={goNext} />
      </div>
    </AuthShell>
  );
}

/* -------------------------------------------------------------------------- */
/*  06 - Niches (step 3/6)                                                    */
/* -------------------------------------------------------------------------- */

const NICHES = [
  "Beauty",
  "Fashion",
  "Lifestyle",
  "Tech",
  "Finance",
  "Food",
  "Travel",
  "Gaming",
  "Music",
  "Education",
  "Fitness",
  "Entertainment",
];

export function NichesStep() {
  const router = useRouter();
  const [selected, setSelected] = useState<string[]>([]);

  const toggle = (niche: string) =>
    setSelected((prev) =>
      prev.includes(niche)
        ? prev.filter((item) => item !== niche)
        : [...prev, niche],
    );

  const goNext = () => {
    saveOnboardingDraft({ niches: selected });
    router.push("/onboarding/creator/platforms");
  };

  return (
    <AuthShell>
      <StepHeader
        step={3}
        total={6}
        title="Pick your niches"
        backHref="/onboarding/creator/type"
      />

      <div
        role="group"
        aria-label="Niches"
        className="mt-6 flex flex-wrap gap-x-2 gap-y-3"
      >
        {NICHES.map((niche) => {
          const isSelected = selected.includes(niche);
          return (
            <button
              key={niche}
              type="button"
              aria-pressed={isSelected}
              onClick={() => toggle(niche)}
              className={`h-10 rounded-full border px-5 text-[14px] leading-5 ${FONT_BODY} ${TEXT_PRIMARY} transition-colors ${
                isSelected
                  ? "border-transparent bg-(--figma-pink)"
                  : "border-black/10 bg-(--figma-bg-page) hover:bg-white"
              }`}
            >
              {niche}
            </button>
          );
        })}
      </div>

      <div className="mt-auto flex flex-col gap-1 pt-8">
        <PrimaryButton disabled={selected.length === 0} onClick={goNext}>
          Continue
        </PrimaryButton>
        <SkipButton onClick={goNext} />
      </div>
    </AuthShell>
  );
}

/* -------------------------------------------------------------------------- */
/*  07 - Connect platforms (step 4/6)                                         */
/* -------------------------------------------------------------------------- */

const PLATFORMS = [
  { id: "tiktok", name: "TikTok", Icon: Music },
  { id: "instagram", name: "Instagram", Icon: Camera },
  { id: "youtube", name: "YouTube", Icon: Video },
  { id: "x", name: "X (Twitter)", Icon: AtSign },
];

export function PlatformsStep() {
  const router = useRouter();
  const [connected, setConnected] = useState<Record<string, boolean>>({
    tiktok: false,
    instagram: false,
    youtube: false,
    x: false,
  });

  const toggle = (id: string) =>
    setConnected((prev) => ({ ...prev, [id]: !prev[id] }));

  const connectedIds = Object.keys(connected).filter((id) => connected[id]);

  const goNext = () => {
    saveOnboardingDraft({ platforms: connectedIds });
    router.push("/onboarding/creator/portfolio");
  };

  return (
    <AuthShell>
      <StepHeader
        step={4}
        total={6}
        title="Connect your platforms"
        backHref="/onboarding/creator/niches"
      />

      <div className="mt-6 flex flex-col gap-3">
        {PLATFORMS.map(({ id, name, Icon }) => {
          const isConnected = connected[id];
          return (
            <button
              key={id}
              type="button"
              aria-pressed={isConnected}
              onClick={() => toggle(id)}
              className="flex w-full items-center gap-3 rounded-xl border border-black/10 bg-(--figma-bg-page) p-4 text-left transition-colors hover:bg-white"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-(--figma-brand-icon-bg) text-(--figma-text-primary)">
                <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span
                  className={`block truncate text-[16px] font-bold leading-6 ${FONT_BODY} ${TEXT_PRIMARY}`}
                >
                  {name}
                </span>
                <span
                  className={`block truncate text-[14px] leading-5 ${FONT_BODY} ${TEXT_PRIMARY}/60`}
                >
                  {isConnected ? "Connected" : "Tap to connect"}
                </span>
              </span>
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                  isConnected
                    ? "bg-(--figma-growth-pill)/20 text-(--figma-text-primary)"
                    : `border border-black/15 bg-(--figma-bg-page) ${TEXT_PRIMARY}`
                }`}
              >
                {isConnected ? (
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-auto flex flex-col gap-1 pt-8">
        <PrimaryButton disabled={connectedIds.length === 0} onClick={goNext}>
          Continue
        </PrimaryButton>
        <SkipButton onClick={goNext} />
      </div>
    </AuthShell>
  );
}

/* -------------------------------------------------------------------------- */
/*  08 - Portfolio (step 5/6)                                                 */
/* -------------------------------------------------------------------------- */

const PORTFOLIO_TONES = [
  "bg-(--figma-growth-pill)",
  "bg-(--figma-brand-icon-bg)",
  "bg-(--figma-verification-bg)",
];

export function PortfolioStep() {
  const router = useRouter();
  const [photoName, setPhotoName] = useState<string | null>(null);
  const [bio, setBio] = useState("");
  const [examples, setExamples] = useState<(string | null)[]>([
    null,
    null,
    null,
  ]);

  const hasExample = examples.some(Boolean);
  const canContinue =
    bio.trim().length > 0 || Boolean(photoName) || hasExample;

  const goNext = () => {
    saveOnboardingDraft({ bio: bio.trim() || undefined });
    router.push("/onboarding/creator/verify");
  };

  return (
    <div className="min-h-screen bg-(--figma-bg-page)">
      <div className="mx-auto flex min-h-screen w-full max-w-[390px] flex-col">
        <header className="bg-(--figma-verification-bg) px-6 pb-6 pt-8">
          <StepHeader
            step={5}
            total={6}
            title="Build your portfolio"
            backHref="/onboarding/creator/platforms"
          />
        </header>

        <div className="flex flex-1 flex-col px-6 pb-10 pt-6">
          <section className="flex items-center gap-4 rounded-2xl border border-black/10 bg-(--figma-bg-page) p-4">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-(--figma-brand-icon-bg) text-(--figma-text-primary)">
              <UserRound className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <p className={`text-[16px] font-bold leading-6 ${FONT_BODY} ${TEXT_PRIMARY}`}>
                Profile Photo
              </p>
              <label className={`mt-2 inline-flex h-9 max-w-full cursor-pointer items-center justify-center rounded-xl bg-(--figma-pink) px-4 text-[16px] font-bold leading-5 ${FONT_BODY} ${TEXT_PRIMARY}`}>
                <input
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={(event) =>
                    setPhotoName(event.target.files?.[0]?.name ?? null)
                  }
                />
                <span className="truncate">{photoName ?? "Upload Photo"}</span>
              </label>
            </div>
          </section>

          <div className="mt-6 flex flex-col gap-1">
            <label htmlFor="onboarding-bio" className={LABEL}>
              BIO
            </label>
            <textarea
              id="onboarding-bio"
              rows={3}
              value={bio}
              onChange={(event) => setBio(event.target.value)}
              placeholder="Tell brands about yourself and your content style..."
              className="min-h-[100px] w-full resize-y rounded-lg border border-black/20 bg-(--figma-bg-page) p-4 text-[16px] leading-6 font-(family-name:--font-body) text-(--figma-text-primary) outline-none placeholder:text-black/50 focus:border-(--figma-pink)"
            />
          </div>

          <p className={`mt-6 text-[14px] leading-5 ${FONT_BODY} ${TEXT_PRIMARY}/60`}>
            Portfolio Examples
          </p>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {PORTFOLIO_TONES.map((tone, index) => (
              <label
                key={index}
                className={`flex h-[98px] cursor-pointer items-center justify-center rounded-2xl ${tone} text-(--figma-text-primary) transition-opacity hover:opacity-90`}
              >
                <input
                  type="file"
                  accept="image/*,video/*"
                  className="sr-only"
                  onChange={(event) => {
                    const name = event.target.files?.[0]?.name ?? null;
                    setExamples((prev) =>
                      prev.map((item, i) => (i === index ? name : item)),
                    );
                  }}
                />
                {examples[index] ? (
                  <Check className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <Plus className="h-5 w-5" aria-hidden="true" />
                )}
              </label>
            ))}
          </div>

          <div className="mt-auto flex flex-col gap-1 pt-8">
            <PrimaryButton disabled={!canContinue} onClick={goNext}>
              Continue
            </PrimaryButton>
            <SkipButton onClick={goNext} />
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  09 - Verify identity (step 6/6)                                           */
/* -------------------------------------------------------------------------- */

const VERIFY_CHECKLIST = [
  { id: "identity", label: "Identity verification", status: "Pending" },
  { id: "social", label: "Social account linked", status: "Done" },
  { id: "profile", label: "Profile complete", status: "Done" },
];

export function IdentityVerifyStep() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-(--figma-bg-page)">
      <div className="mx-auto flex min-h-screen w-full max-w-[390px] flex-col">
        <header className="bg-(--figma-brand-icon-bg) px-6 pb-6 pt-8">
          <StepHeader
            step={6}
            total={6}
            title="Verify your identity"
            backHref="/onboarding/creator/portfolio"
          />
        </header>

        <div className="flex flex-1 flex-col px-6 pb-10 pt-6">
          <div className="flex flex-col items-center text-center">
            <span className="flex h-[72px] w-[72px] items-center justify-center rounded-full bg-(--figma-pink) text-(--figma-text-primary)">
              <Lock className="h-8 w-8" aria-hidden="true" />
            </span>
            <p
              className={`mt-5 max-w-[294px] text-[16px] leading-6 ${FONT_BODY} ${TEXT_PRIMARY}/60`}
            >
              Verified creators get access to trusted campaigns and higher
              reward tiers.
            </p>
          </div>

          <div className="mt-6 rounded-2xl border border-black/10 bg-(--figma-bg-page) p-4">
            <ul className="divide-y divide-black/10">
              {VERIFY_CHECKLIST.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <span className={`text-[16px] leading-6 ${FONT_BODY} ${TEXT_PRIMARY}`}>
                    {item.label}
                  </span>
                  <StatusBadge status={item.status} />
                </li>
              ))}
            </ul>
          </div>

          <p className={`mt-6 text-[14px] leading-5 ${FONT_BODY} ${TEXT_PRIMARY}/60`}>
            UPLOAD GOVERNMENT ID
          </p>
          <div className="mt-2">
            <UploadBox
              id="onboarding-gov-id"
              icon={<UploadCloud className="h-6 w-6" aria-hidden="true" />}
              label="Tap to upload NIN, passport or driver's license"
            />
          </div>

          <div className="mt-auto pt-8">
            <PrimaryButton onClick={() => router.push("/onboarding/verify-email")}>
              Complete Setup
            </PrimaryButton>
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  39 - Email verification prompt                                            */
/* -------------------------------------------------------------------------- */

export function EmailVerifyPrompt() {
  const router = useRouter();
  const [email, setEmail] = useState("amara@email.com");
  const [resent, setResent] = useState(false);

  useEffect(() => {
    const draft = readOnboardingDraft();
    if (draft.email) setEmail(draft.email);
  }, []);

  return (
    <AuthShell>
      <OnboardingBack href="/onboarding/creator/verify" />

      <div className="mt-12 flex flex-col items-center text-center">
        <span className="flex h-[72px] w-[72px] items-center justify-center rounded-full border border-black/10 bg-(--figma-bg-page) text-(--figma-text-primary)">
          <Mail className="h-8 w-8" aria-hidden="true" />
        </span>
        <h1 className={`mt-8 text-[28px] font-medium leading-9 ${FONT_DISPLAY} ${TEXT_PRIMARY}`}>
          Verify your email
        </h1>
        <p
          className={`mt-2 max-w-[294px] text-[16px] leading-6 ${FONT_BODY} ${TEXT_PRIMARY}/70`}
        >
          We sent a link to {email}. Click it to continue.
        </p>
      </div>

      <div className="mt-6">
        <button
          type="button"
          onClick={() => setResent(true)}
          className={`text-[14px] leading-5 ${FONT_BODY} ${TEXT_PRIMARY} hover:underline`}
        >
          {resent ? "Code sent again" : "Didn't get it? Resend"}
        </button>
      </div>

      <div className="mt-auto pt-8">
        <PrimaryButton
          onClick={() => router.push("/onboarding/verification/pending")}
        >
          I&apos;ve Verified
        </PrimaryButton>
      </div>
    </AuthShell>
  );
}

/* -------------------------------------------------------------------------- */
/*  40 - Manual verification fallback                                         */
/* -------------------------------------------------------------------------- */

export function ManualVerificationStep() {
  const router = useRouter();
  const [screenshotName, setScreenshotName] = useState<string | null>(null);

  return (
    <AuthShell>
      <OnboardingBack href="/onboarding/creator/platforms" />

      <div className="mt-6">
        <h1 className={`text-[28px] font-medium leading-9 ${FONT_DISPLAY} ${TEXT_PRIMARY}`}>
          Couldn&apos;t connect automatically
        </h1>
        <p className={`mt-1 text-[16px] leading-6 ${FONT_BODY} ${TEXT_PRIMARY}/70`}>
          No problem, verify manually instead.
        </p>
      </div>

      <label className="mt-8 flex cursor-pointer items-start gap-4 rounded-2xl border border-black/10 bg-(--figma-bg-page) p-4 transition-colors hover:bg-white">
        <input
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={(event) =>
            setScreenshotName(event.target.files?.[0]?.name ?? null)
          }
        />
        <Camera className="mt-0.5 h-5 w-5 shrink-0 text-(--figma-text-primary)" aria-hidden="true" />
        <span className="min-w-0 flex-1">
          <span className={`block text-[16px] font-bold leading-6 ${FONT_BODY} ${TEXT_PRIMARY}`}>
            Upload a screenshot
          </span>
          <span className={`block text-[14px] leading-5 ${FONT_BODY} ${TEXT_PRIMARY}/60`}>
            {screenshotName
              ? `Selected: ${screenshotName}`
              : "Show your profile page with follower count visible"}
          </span>
        </span>
      </label>

      <div className="mt-3 flex items-start gap-4 rounded-2xl border border-black/10 bg-(--figma-bg-page) p-4">
        <KeyRound className="mt-0.5 h-5 w-5 shrink-0 text-(--figma-text-primary)" aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <p className={`text-[16px] font-bold leading-6 ${FONT_BODY} ${TEXT_PRIMARY}`}>
            Enter a verification code
          </p>
          <p className={`text-[14px] leading-5 ${FONT_BODY} ${TEXT_PRIMARY}/60`}>
            Add this to your bio temporarily: CR-8X4K
          </p>
        </div>
      </div>

      <div className="mt-auto pt-8">
        <PrimaryButton
          disabled={!screenshotName}
          onClick={() => router.push("/onboarding/verification/pending")}
        >
          Submit for Review
        </PrimaryButton>
      </div>
    </AuthShell>
  );
}

/* -------------------------------------------------------------------------- */
/*  41 - Verification pending                                                 */
/* -------------------------------------------------------------------------- */

export function VerificationPendingScreen() {
  return (
    <div className="min-h-screen bg-(--figma-bg-page)">
      <div className="mx-auto flex min-h-screen w-full max-w-[390px] flex-col">
        <header className="bg-(--figma-brand-icon-bg) px-6 pb-6 pt-8">
          <OnboardingBack href="/onboarding/verify-email" />
          <h1 className={`mt-4 text-[28px] font-medium leading-9 ${FONT_DISPLAY} ${TEXT_PRIMARY}`}>
            Verification in Progress
          </h1>
        </header>

        <div className="flex flex-1 flex-col px-6 pb-10 pt-6">
          <div className="flex flex-col items-center text-center">
            <span className="flex h-[72px] w-[72px] items-center justify-center rounded-full bg-(--figma-pink) text-(--figma-text-primary)">
              <Hourglass className="h-8 w-8" aria-hidden="true" />
            </span>
            <h2 className={`mt-6 text-[28px] font-medium leading-9 ${FONT_DISPLAY} ${TEXT_PRIMARY}`}>
              You&apos;re almost in!
            </h2>
            <p
              className={`mt-1 max-w-[294px] text-[16px] leading-6 ${FONT_BODY} ${TEXT_PRIMARY}/60`}
            >
              We&apos;re reviewing your ID. This usually takes under 24 hours.
            </p>
          </div>

          <div className="mt-6 rounded-2xl border border-black/10 bg-(--figma-bg-page) p-4">
            <p className={`text-[14px] leading-5 ${FONT_BODY} ${TEXT_PRIMARY}/60`}>
              WHILE YOU WAIT
            </p>
            <p className={`mt-1 text-[14px] leading-5 ${FONT_BODY} ${TEXT_PRIMARY}/90`}>
              You can browse campaigns now, but you&apos;ll need to be verified
              before applying to premium ones.
            </p>
          </div>

          <div className="mt-auto pt-8">
            <SecondaryButton href="/discovery">Browse Campaigns</SecondaryButton>
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  42 - Verification rejected                                                */
/* -------------------------------------------------------------------------- */

export function VerificationRejectedScreen() {
  return (
    <div className="min-h-screen bg-(--figma-bg-page)">
      <div className="mx-auto flex min-h-screen w-full max-w-[390px] flex-col">
        <header className="bg-(--figma-verification-bg) px-6 pb-6 pt-8">
          <OnboardingBack href="/onboarding/creator/verify" />
          <h1 className={`mt-4 text-[28px] font-medium leading-9 ${FONT_DISPLAY} ${TEXT_PRIMARY}`}>
            Verification Status
          </h1>
        </header>

        <div className="flex flex-1 flex-col px-6 pb-10 pt-6">
          <div className="flex flex-col items-center text-center">
            <span className="flex h-[72px] w-[72px] items-center justify-center rounded-full bg-(--figma-verification-bg) text-(--figma-text-primary)">
              <ShieldX className="h-8 w-8" aria-hidden="true" />
            </span>
            <h2 className={`mt-6 text-[28px] font-medium leading-9 ${FONT_DISPLAY} ${TEXT_PRIMARY}`}>
              Needs another try
            </h2>
          </div>

          <div className="mt-6 rounded-2xl border border-black/10 bg-(--figma-bg-page) p-4">
            <p className={`text-[14px] leading-5 ${FONT_BODY} ${TEXT_PRIMARY}/60`}>
              WHY IT WAS REJECTED
            </p>
            <p className={`mt-1 text-[16px] leading-6 ${FONT_BODY} ${TEXT_PRIMARY}/90`}>
              The photo on your ID doesn&apos;t clearly match your profile
              photo. Please upload a clearer image of both.
            </p>
          </div>

          <div className="mt-auto pt-8">
            <PrimaryButton href="/onboarding/creator/verify">
              Resubmit ID
            </PrimaryButton>
          </div>
        </div>
      </div>
    </div>
  );
}
