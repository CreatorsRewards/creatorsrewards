"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlarmClock,
  Banknote,
  Bell,
  Check,
  CheckCheck,
  Clapperboard,
  Coins,
  Search,
  Target,
  TrendingUp,
  Trophy,
  Users,
  type LucideIcon,
} from "lucide-react";

import { LogoutConfirmModal } from "@/app/components/creator/LogoutConfirmModal";
import {
  BRAND_CAMPAIGNS,
  BRAND_CREATORS,
  brandSubmissionList,
  type BrandSubmission,
} from "@/lib/brand-data";
import {
  INITIAL_NOTIFICATIONS,
  type CreatorNotification,
  type NotificationIcon,
} from "@/lib/notifications";
import {
  B_CARD,
  B_FONT_BODY,
  B_FONT_DISPLAY,
  B_LABEL,
  B_TEXT,
  BrandBackButton,
  BrandCampaignCard,
  BrandCreatorCard,
  BrandDocUploadRow,
  BrandField,
  BrandFilterChip,
  BrandOptionButton,
  BrandPageHeading,
  BrandPrimaryButton,
  BrandProgressSegments,
  BrandSecondaryButton,
  BrandTextarea,
  BrandUploadBox,
} from "./BrandParts";

/* -------------------------------------------------------------------------- */
/*  Campaigns list                                                            */
/* -------------------------------------------------------------------------- */

export type CampaignTab =
  | "active"
  | "applications"
  | "reviews"
  | "completed"
  | "draft";

const CAMPAIGN_TABS: { id: CampaignTab; label: string }[] = [
  { id: "active", label: "Active" },
  { id: "applications", label: "Applications" },
  { id: "reviews", label: "Content reviews" },
  { id: "completed", label: "Completed" },
  { id: "draft", label: "Draft" },
];

export function BrandCampaignsScreen({
  initialTab = "active",
}: {
  initialTab?: CampaignTab;
}) {
  const [tab, setTab] = useState<CampaignTab>(initialTab);
  const submissions = brandSubmissionList();

  const countFor = (id: CampaignTab) => {
    if (id === "reviews") return submissions.length;
    const status =
      id === "active"
        ? "Active"
        : id === "applications"
          ? "Application"
          : id === "completed"
            ? "Completed"
            : "Draft";
    return BRAND_CAMPAIGNS.filter((campaign) => campaign.status === status)
      .length;
  };

  const selectTab = (next: CampaignTab) => {
    setTab(next);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("tab", next);
      window.history.replaceState(null, "", url.toString());
    }
  };

  const campaigns = BRAND_CAMPAIGNS.filter((campaign) => {
    if (tab === "active") return campaign.status === "Active";
    if (tab === "applications") return campaign.status === "Application";
    if (tab === "completed") return campaign.status === "Completed";
    if (tab === "draft") return campaign.status === "Draft";
    return false;
  });

  return (
    <div>
      <BrandPageHeading
        title="Campaigns"
        icon={<Trophy className="h-4 w-4" aria-hidden="true" />}
        action={
          <Link
            href="/brand/campaigns/new"
            className={`inline-flex h-9 shrink-0 items-center justify-center gap-1 rounded-full bg-[#fb7185] px-4 text-[16px] font-bold leading-5 ${B_FONT_BODY} text-white no-underline transition-opacity hover:opacity-90`}
          >
            + New
          </Link>
        }
      />

      <div className="mt-5 flex gap-2 overflow-x-auto pb-1">
        {CAMPAIGN_TABS.map(({ id, label }) => {
          const active = tab === id;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={active}
              onClick={() => selectTab(id)}
              className={`inline-flex h-9 shrink-0 items-center gap-2 rounded-full px-3.5 text-[16px] font-bold leading-5 ${B_FONT_BODY} transition-colors ${
                active
                  ? "bg-[#fb7185] text-white"
                  : "border border-white/10 bg-white/[0.08] text-white/60 hover:bg-white/[0.12]"
              }`}
            >
              {label}
              <span
                className={`flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[11px] font-bold ${
                  active ? "bg-white/20 text-white" : "bg-white/10 text-white/70"
                }`}
              >
                {countFor(id)}
              </span>
            </button>
          );
        })}
      </div>

      {tab === "reviews" ? (
        <div className="mt-5 flex flex-col gap-3">
          {submissions.map((submission) => (
            <article key={submission.id} className={`${B_CARD} p-4`}>
              <div className="flex items-center gap-3">
                <span
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#fb7185] text-[20px] font-bold leading-6 ${B_FONT_BODY} text-white`}
                >
                  {submission.initial}
                </span>
                <div className="min-w-0 flex-1">
                  <p
                    className={`truncate text-[16px] font-bold leading-6 ${B_FONT_BODY} ${B_TEXT}`}
                  >
                    {submission.creator}
                  </p>
                  <p
                    className={`truncate text-[11px] leading-4 ${B_FONT_BODY} text-white/50`}
                  >
                    {submission.platform} - {submission.submitted}
                  </p>
                </div>
                <Link
                  href={`/brand/submissions/${submission.id}`}
                  className={`inline-flex h-9 shrink-0 items-center justify-center rounded-xl bg-[#fb7185] px-4 text-[13px] font-bold leading-5 ${B_FONT_BODY} text-white no-underline transition-opacity hover:opacity-90`}
                >
                  Review
                </Link>
              </div>
              <div
                className={`mt-3 flex gap-4 text-[11px] leading-4 ${B_FONT_BODY} text-white/60`}
              >
                <span>Views {submission.views}</span>
                <span>Engagement {submission.engagement}</span>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="mt-5 flex flex-col gap-3">
          {campaigns.map((campaign) => (
            <BrandCampaignCard key={campaign.id} campaign={campaign} />
          ))}
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Create campaign wizard (10 steps)                                         */
/* -------------------------------------------------------------------------- */

const CAMPAIGN_STEPS = [
  "Campaign Name",
  "Campaign Objective",
  "Creator Type",
  "Niche & Category",
  "Platform",
  "Deliverables",
  "Timeline",
  "Performance Target",
  "Budget & Rewards",
  "Review & Publish",
];

const OBJECTIVES = [
  "Brand Awareness",
  "Product Launch",
  "Sales & Conversations",
  "App Downloads",
  "Event Promotion",
];

const CREATOR_TYPES = [
  "UGC Creator",
  "Clipper",
  "Micro Influencer",
  "Nano Influencer",
];

const CAMPAIGN_NICHES = [
  "Beauty",
  "Tech",
  "Finance",
  "Fitness",
  "Food",
  "Lifestyle",
  "Entertainment",
  "Travel",
  "Fashion",
  "Gaming",
];

const CAMPAIGN_PLATFORMS = [
  "TikTok",
  "Instagram",
  "YouTube",
  "Facebook",
  "X",
];

const REWARD_STRUCTURES = [
  "Base reward on delivery",
  "Bonus for exceeding views target",
  "Top performer bonus",
];

function toggleValue(list: string[], value: string): string[] {
  return list.includes(value)
    ? list.filter((item) => item !== value)
    : [...list, value];
}

export function CreateCampaignWizard() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [published, setPublished] = useState(false);

  const [name, setName] = useState("");
  const [objective, setObjective] = useState("");
  const [creatorType, setCreatorType] = useState("");
  const [niches, setNiches] = useState<string[]>([]);
  const [platforms, setPlatforms] = useState<string[]>([]);
  const [videos, setVideos] = useState("");
  const [format, setFormat] = useState("");
  const [duration, setDuration] = useState("");
  const [requirements, setRequirements] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [deadline, setDeadline] = useState("");
  const [targetViews, setTargetViews] = useState("");
  const [minEngagement, setMinEngagement] = useState("");
  const [targetDeliverables, setTargetDeliverables] = useState("");
  const [budget, setBudget] = useState("");
  const [creatorReward, setCreatorReward] = useState("");
  const [rewardStructure, setRewardStructure] = useState("");

  const filled = (value: string) => value.trim().length > 0;
  const canContinue =
    step === 1
      ? filled(name)
      : step === 2
        ? Boolean(objective)
        : step === 3
          ? Boolean(creatorType)
          : step === 4
            ? niches.length > 0
            : step === 5
              ? platforms.length > 0
              : step === 6
                ? [videos, format, duration, requirements].every(filled)
                : step === 7
                  ? [startDate, endDate, deadline].every(filled)
                  : step === 8
                    ? [targetViews, minEngagement, targetDeliverables].every(
                        filled,
                      )
                    : step === 9
                      ? filled(budget) &&
                        filled(creatorReward) &&
                        Boolean(rewardStructure)
                      : true;

  const goBack = () => {
    if (step > 1) setStep(step - 1);
    else router.push("/brand/campaigns");
  };

  const next = () => {
    if (step < 10) setStep(step + 1);
    else setPublished(true);
  };

  if (published) {
    return (
      <div className="mx-auto flex min-h-[70vh] w-full max-w-[390px] flex-col items-center justify-center text-center">
        <span className="flex h-[72px] w-[72px] items-center justify-center rounded-full bg-[#fb7185] text-white">
          <Check className="h-8 w-8" aria-hidden="true" />
        </span>
        <h1
          className={`mt-6 text-[28px] font-medium leading-9 ${B_FONT_DISPLAY} ${B_TEXT}`}
        >
          Campaign Published
        </h1>
        <p
          className={`mt-2 max-w-[294px] text-[16px] leading-6 ${B_FONT_BODY} text-white/60`}
        >
          Your campaign is now live. Creators can start applying immediately.
        </p>
        <div className="mt-8 w-full">
          <BrandPrimaryButton href="/brand/campaigns">
            View my campaigns
          </BrandPrimaryButton>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto flex min-h-[70vh] w-full max-w-[390px] flex-col">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className={`text-[16px] leading-6 ${B_FONT_BODY} text-white/40`}>
            Create campaign
          </p>
          <h1
            className={`text-[28px] font-medium leading-9 ${B_FONT_DISPLAY} ${B_TEXT}`}
          >
            {CAMPAIGN_STEPS[step - 1]}
          </h1>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <span className={`text-[14px] leading-5 ${B_FONT_BODY} text-white/50`}>
            {step}/10
          </span>
          <button
            type="button"
            onClick={goBack}
            aria-label="Go back"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-[#fafaf9] transition-opacity hover:opacity-80"
          >
            <span aria-hidden="true">←</span>
          </button>
        </div>
      </div>

      <div className="mt-2">
        <BrandProgressSegments step={step} total={10} />
      </div>

      <div className="mt-6 flex flex-1 flex-col gap-4">
        {step === 1 && (
          <BrandField
            id="campaign-name"
            label="CAMPAIGN NAME"
            placeholder="eg Summer glow collection UGC"
            value={name}
            onChange={setName}
          />
        )}

        {step === 2 && (
          <div className="flex flex-col gap-2">
            {OBJECTIVES.map((option) => (
              <BrandOptionButton
                key={option}
                label={option}
                active={objective === option}
                onClick={() => setObjective(option)}
              />
            ))}
          </div>
        )}

        {step === 3 && (
          <div className="flex flex-col gap-2">
            {CREATOR_TYPES.map((option) => (
              <BrandOptionButton
                key={option}
                label={option}
                active={creatorType === option}
                onClick={() => setCreatorType(option)}
              />
            ))}
          </div>
        )}

        {step === 4 && (
          <div className="flex flex-wrap gap-2">
            {CAMPAIGN_NICHES.map((option) => (
              <BrandFilterChip
                key={option}
                label={option}
                active={niches.includes(option)}
                onClick={() => setNiches((prev) => toggleValue(prev, option))}
              />
            ))}
          </div>
        )}

        {step === 5 && (
          <div className="flex flex-wrap gap-2">
            {CAMPAIGN_PLATFORMS.map((option) => (
              <BrandFilterChip
                key={option}
                label={option}
                active={platforms.includes(option)}
                onClick={() =>
                  setPlatforms((prev) => toggleValue(prev, option))
                }
              />
            ))}
          </div>
        )}

        {step === 6 && (
          <>
            <BrandField
              id="campaign-videos"
              label="NUMBER OF VIDEOS/POSTS"
              placeholder="Eg 3 videos"
              value={videos}
              onChange={setVideos}
            />
            <BrandField
              id="campaign-format"
              label="CONTENT FORMAT"
              placeholder="eg Vertical 9:16 Reels"
              value={format}
              onChange={setFormat}
            />
            <BrandField
              id="campaign-duration"
              label="DURATION"
              placeholder="eg 30-60 Seconds"
              value={duration}
              onChange={setDuration}
            />
            <BrandTextarea
              id="campaign-requirements"
              label="REQUIREMENTS"
              placeholder="Mention @glowskin, Use #glowskin"
              value={requirements}
              onChange={setRequirements}
              rows={2}
            />
          </>
        )}

        {step === 7 && (
          <>
            <BrandField
              id="campaign-start"
              label="START DATE"
              type="date"
              placeholder="dd/mm/yy"
              value={startDate}
              onChange={setStartDate}
            />
            <BrandField
              id="campaign-end"
              label="END DATE"
              type="date"
              placeholder="dd/mm/yy"
              value={endDate}
              onChange={setEndDate}
            />
            <BrandField
              id="campaign-deadline"
              label="APPLICATION DEADLINE"
              type="date"
              placeholder="dd/mm/yy"
              value={deadline}
              onChange={setDeadline}
            />
          </>
        )}

        {step === 8 && (
          <>
            <BrandField
              id="campaign-target-views"
              label="TARGET VIEW"
              placeholder="eg 120,000"
              value={targetViews}
              onChange={setTargetViews}
            />
            <BrandField
              id="campaign-min-engagement"
              label="MIN ENGAGEMENT RATE"
              placeholder="eg 5%"
              value={minEngagement}
              onChange={setMinEngagement}
            />
            <BrandField
              id="campaign-target-deliverables"
              label="REQUIREMENT DELIVERABLES"
              placeholder="eg 3 Approved Videos"
              value={targetDeliverables}
              onChange={setTargetDeliverables}
            />
          </>
        )}

        {step === 9 && (
          <>
            <BrandField
              id="campaign-budget"
              label="TOTAL CAMPAIGN BUDGET"
              placeholder="₦ 120,000"
              value={budget}
              onChange={setBudget}
            />
            <BrandField
              id="campaign-reward"
              label="CREATORS REWARD (PER CREATOR)"
              placeholder="₦ 32,500"
              value={creatorReward}
              onChange={setCreatorReward}
            />
            <div>
              <p className={B_LABEL}>Reward Structure</p>
              <div className="mt-2 flex flex-col gap-2">
                {REWARD_STRUCTURES.map((option) => (
                  <BrandOptionButton
                    key={option}
                    label={option}
                    active={rewardStructure === option}
                    onClick={() => setRewardStructure(option)}
                  />
                ))}
              </div>
            </div>
          </>
        )}

        {step === 10 && (
          <section className={`${B_CARD} p-4`}>
            <h2
              className={`text-[16px] font-bold leading-6 ${B_FONT_BODY} ${B_TEXT}`}
            >
              Campaign Summary
            </h2>
            <dl className="mt-3 flex flex-col gap-2">
              {[
                ["Campaign Name", name],
                ["Objective", objective],
                ["Creators Type", creatorType],
                ["Platforms", platforms.join(", ")],
                ["Budget", budget],
                ["Creators Reward", creatorReward],
              ].map(([label, value]) => (
                <div key={label} className="flex items-start justify-between gap-3">
                  <dt className={`text-[13px] leading-5 ${B_FONT_BODY} text-white/50`}>
                    {label}
                  </dt>
                  <dd
                    className={`text-right text-[13px] font-bold leading-5 ${B_FONT_BODY} ${B_TEXT}`}
                  >
                    {value || "—"}
                  </dd>
                </div>
              ))}
            </dl>
            <p className={`mt-4 text-[11px] leading-4 ${B_FONT_BODY} text-white/40`}>
              By publishing, you agree that creator rewards will be held in
              escrow and released upon campaign completion.
            </p>
          </section>
        )}
      </div>

      <div className="mt-8">
        <BrandPrimaryButton disabled={!canContinue} onClick={next}>
          {step === 10 ? "Publish Campaign" : "Continue"}
        </BrandPrimaryButton>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Find creators                                                             */
/* -------------------------------------------------------------------------- */

const CREATOR_FILTERS = [
  "All",
  "UGC",
  "Micro",
  "Nano",
  "Clipper",
  "Beauty",
  "Tech",
  "Fashion",
] as const;

type CreatorFilter = (typeof CREATOR_FILTERS)[number];

export function BrandCreatorsScreen() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<CreatorFilter>("All");

  const filtered = BRAND_CREATORS.filter((creator) => {
    const q = query.trim().toLowerCase();
    const matchesQuery =
      q === "" ||
      creator.name.toLowerCase().includes(q) ||
      creator.role.toLowerCase().includes(q) ||
      creator.niches.some((niche) => niche.includes(q));
    if (!matchesQuery) return false;

    if (filter === "All") return true;
    if (filter === "Beauty" || filter === "Tech" || filter === "Fashion") {
      return creator.niches.includes(filter.toLowerCase());
    }
    return creator.roleKey === filter.toLowerCase();
  });

  return (
    <div>
      <BrandPageHeading
        title="Creators"
        icon={<Users className="h-4 w-4" aria-hidden="true" />}
      />

      <div className="mt-5 flex h-11 items-center gap-2 rounded-2xl bg-white/[0.08] px-4">
        <Search className="h-5 w-5 shrink-0 text-white/40" aria-hidden="true" />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search by name, niche, platform..."
          aria-label="Search creators"
          className={`w-full bg-transparent text-[14px] leading-5 ${B_FONT_BODY} text-[#fafaf9] outline-none placeholder:text-white/30`}
        />
      </div>

      <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
        {CREATOR_FILTERS.map((chip) => (
          <BrandFilterChip
            key={chip}
            label={chip}
            active={filter === chip}
            onClick={() => setFilter(chip)}
          />
        ))}
      </div>

      <div className="mt-5 flex flex-col gap-3">
        {filtered.length > 0 ? (
          filtered.map((creator) => (
            <BrandCreatorCard key={creator.id} creator={creator} />
          ))
        ) : (
          <p
            className={`py-8 text-center text-[14px] leading-5 ${B_FONT_BODY} text-white/50`}
          >
            No creators match your filters.
          </p>
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Brand setup wizard (4 steps)                                              */
/* -------------------------------------------------------------------------- */

const INDUSTRIES = [
  "Beauty & Skincare",
  "FMCG",
  "Fintech",
  "Travel & Lifestyle",
  "Entertainment",
  "Startup & App",
  "Fashion",
  "Food & Beverage",
];

const BRAND_GOALS = [
  "Brand Awareness",
  "Product Launch",
  "Sales & Conversations",
  "App Downloads",
  "Event Promotion",
];

const SETUP_TITLES = [
  "Tell us about your brand",
  "Your Industry",
  "Describe Your Goals",
  "Verify Your Business",
];

export function BrandSetupWizard() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [done, setDone] = useState(false);

  const [logoName, setLogoName] = useState<string | null>(null);
  const [brandName, setBrandName] = useState("");
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [industry, setIndustry] = useState("");
  const [description, setDescription] = useState("");
  const [goals, setGoals] = useState<string[]>([]);
  const [businessDoc, setBusinessDoc] = useState<string | null>(null);
  const [directorId, setDirectorId] = useState<string | null>(null);

  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const canContinue =
    step === 1
      ? brandName.trim().length > 0 &&
        emailOk &&
        website.trim().length > 0
      : step === 2
        ? Boolean(industry)
        : step === 3
          ? description.trim().length > 0
          : step === 4
            ? Boolean(businessDoc) && Boolean(directorId)
            : true;

  if (done) {
    return (
      <div className="mx-auto flex min-h-[70vh] w-full max-w-[390px] flex-col items-center justify-center text-center">
        <span className="flex h-[72px] w-[72px] items-center justify-center rounded-full bg-[#fb7185] text-white">
          <Bell className="h-8 w-8" aria-hidden="true" />
        </span>
        <h1
          className={`mt-6 text-[28px] font-medium leading-9 ${B_FONT_DISPLAY} ${B_TEXT}`}
        >
          We&apos;ll notify you
        </h1>
        <p
          className={`mt-2 max-w-[294px] text-[16px] leading-6 ${B_FONT_BODY} text-white/60`}
        >
          You&apos;ll receive a notification when your verification is
          complete.
        </p>
        <div className="mt-8 w-full">
          <BrandPrimaryButton onClick={() => router.push("/brand")}>
            Go to dashboard
          </BrandPrimaryButton>
        </div>
      </div>
    );
  }

  const goBack = () => {
    if (step > 1) setStep(step - 1);
    else router.push("/brand");
  };

  const next = () => {
    if (step < 4) setStep(step + 1);
    else setDone(true);
  };

  return (
    <div className="mx-auto flex min-h-[70vh] w-full max-w-[390px] flex-col">
      <div className="flex items-center justify-between gap-3">
        <BrandBackButton onClick={goBack} />
        <span className={`text-[14px] leading-5 ${B_FONT_BODY} text-white/50`}>
          {step}/4
        </span>
      </div>
      <div className={`mt-3 text-[16px] leading-6 ${B_FONT_BODY} text-white/40`}>
        Brand setup
      </div>
      <h1
        className={`text-[28px] font-medium leading-9 ${B_FONT_DISPLAY} ${B_TEXT}`}
      >
        {SETUP_TITLES[step - 1]}
      </h1>

      <div className="mt-6 flex flex-1 flex-col gap-4">
        {step === 1 && (
          <>
            <BrandUploadBox
              id="brand-logo"
              title={logoName ?? "Upload Logo"}
              onFileChange={setLogoName}
            />
            <BrandField
              id="brand-name"
              label="Brand Name"
              placeholder="Glowskin africa"
              value={brandName}
              onChange={setBrandName}
            />
            <BrandField
              id="brand-email"
              label="E-mail"
              type="email"
              inputMode="email"
              placeholder="hello@glowskinafrica.com"
              value={email}
              onChange={setEmail}
            />
            <BrandField
              id="brand-website"
              label="Website"
              type="url"
              inputMode="url"
              placeholder="http://glowskinafrica.com"
              value={website}
              onChange={setWebsite}
            />
          </>
        )}

        {step === 2 && (
          <div className="flex flex-col gap-2">
            {INDUSTRIES.map((option) => (
              <BrandOptionButton
                key={option}
                label={option}
                active={industry === option}
                onClick={() => setIndustry(option)}
              />
            ))}
          </div>
        )}

        {step === 3 && (
          <>
            <BrandTextarea
              id="brand-description"
              label="BRAND DESCRIPTION"
              placeholder="Tell creators what your brand is about..."
              value={description}
              onChange={setDescription}
            />
            <div>
              <p className={B_LABEL}>Goals</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {BRAND_GOALS.map((goal) => (
                  <BrandFilterChip
                    key={goal}
                    label={goal}
                    active={goals.includes(goal)}
                    onClick={() =>
                      setGoals((prev) => toggleValue(prev, goal))
                    }
                  />
                ))}
              </div>
            </div>
          </>
        )}

        {step === 4 && (
          <>
            <p className={`text-[16px] leading-6 ${B_FONT_BODY} text-white/60`}>
              Verified brands get trust badges on campaigns and creator
              priority.
            </p>
            <BrandDocUploadRow
              id="business-document"
              title="Business document registration"
              hint="PDF, PNG or JPEG"
              fileName={businessDoc}
              onFileChange={setBusinessDoc}
            />
            <BrandDocUploadRow
              id="director-id"
              title="Director/Owner ID"
              hint="PDF, PNG or JPEG"
              fileName={directorId}
              onFileChange={setDirectorId}
            />
          </>
        )}
      </div>

      <div className="mt-8">
        <BrandPrimaryButton disabled={!canContinue} onClick={next}>
          {step === 4 ? "Submit for review" : "Continue"}
        </BrandPrimaryButton>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Submission review                                                         */
/* -------------------------------------------------------------------------- */

export function SubmissionReviewScreen({
  submission,
}: {
  submission: BrandSubmission;
}) {
  const [notes, setNotes] = useState("");
  const [decision, setDecision] = useState<"approved" | "revision" | null>(
    null,
  );

  return (
    <div className="mx-auto max-w-[420px]">
      <BrandPageHeading
        title="Review Submission"
        backHref="/brand/campaigns?tab=reviews"
      />

      <section className={`mt-5 ${B_CARD} p-4`}>
        <div className="flex items-start gap-3">
          <span
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#fb7185] text-[18px] font-bold leading-6 ${B_FONT_BODY} text-white`}
          >
            {submission.initial}
          </span>
          <div className="min-w-0 flex-1">
            <p
              className={`truncate text-[18px] font-bold leading-6 ${B_FONT_BODY} ${B_TEXT}`}
            >
              {submission.creator}
            </p>
            <p className={`truncate text-[11px] leading-4 ${B_FONT_BODY} text-white/50`}>
              {submission.campaign}
            </p>
          </div>
          <span className="inline-flex shrink-0 items-center rounded-full bg-[#ffddbf]/15 px-2.5 py-1 text-[12px] font-bold leading-4 text-[#ffddbf]">
            {submission.status}
          </span>
        </div>

        <dl className="mt-4 grid grid-cols-3 gap-2">
          <div>
            <dd className={`text-[13px] font-bold leading-5 ${B_FONT_BODY} ${B_TEXT}`}>
              {submission.platform}
            </dd>
            <dt className={`text-[12px] leading-4 ${B_FONT_BODY} text-white/40`}>
              Platform
            </dt>
          </div>
          <div>
            <dd className={`text-[13px] font-bold leading-5 ${B_FONT_BODY} ${B_TEXT}`}>
              {submission.views}
            </dd>
            <dt className={`text-[12px] leading-4 ${B_FONT_BODY} text-white/40`}>
              Views
            </dt>
          </div>
          <div>
            <dd className={`text-[13px] font-bold leading-5 ${B_FONT_BODY} ${B_TEXT}`}>
              {submission.engagement}
            </dd>
            <dt className={`text-[12px] leading-4 ${B_FONT_BODY} text-white/40`}>
              Engagement
            </dt>
          </div>
        </dl>
      </section>

      <section className="mt-3 rounded-[18px] border border-white/20 bg-white/[0.06] p-4">
        <div className="flex items-center justify-between gap-3">
          <p className={`text-[13px] leading-5 ${B_FONT_BODY} text-white/60`}>
            Content Preview
          </p>
          <p className={`text-[12px] leading-4 ${B_FONT_BODY} text-white/40`}>
            {submission.postDate}
          </p>
        </div>
        <div className="mt-3 flex h-[160px] items-center justify-center rounded-2xl bg-black/30 text-white/30">
          <Clapperboard className="h-8 w-8" aria-hidden="true" />
        </div>
      </section>

      <section className="mt-3 rounded-2xl bg-white/[0.06] p-4">
        <h2 className={`text-[14px] font-bold leading-5 ${B_FONT_BODY} ${B_TEXT}`}>
          Requirement Checklist.
        </h2>
        <ul className="mt-3 flex flex-col gap-3">
          {submission.checklist.map((item) => (
            <li
              key={item}
              className={`flex items-center gap-2 text-[13px] leading-5 ${B_FONT_BODY} text-white/70`}
            >
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#fb7185]/20 text-[#fb7185]">
                <Check className="h-3 w-3" aria-hidden="true" />
              </span>
              {item}
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-4">
        <BrandTextarea
          id="revision-notes"
          label="REVISION NOTES (OPTIONAL)"
          placeholder="Describe what needs to change if requesting revision..."
          value={notes}
          onChange={setNotes}
          rows={3}
        />
      </div>

      {decision ? (
        <div className={`mt-4 ${B_CARD} p-4 text-center`}>
          <p className={`text-[16px] font-bold leading-6 ${B_FONT_BODY} ${B_TEXT}`}>
            {decision === "approved"
              ? "Submission approved"
              : "Revision requested"}
          </p>
          <p className={`mt-1 text-[13px] leading-5 ${B_FONT_BODY} text-white/60`}>
            {decision === "approved"
              ? "The creator has been notified and the reward is ready for payout."
              : "The creator will be asked to resubmit their content."}
          </p>
          <div className="mt-4">
            <BrandSecondaryButton href="/brand/campaigns?tab=reviews">
              Back to content reviews
            </BrandSecondaryButton>
          </div>
        </div>
      ) : (
        <div className="mt-4 flex gap-3">
          <BrandSecondaryButton onClick={() => setDecision("revision")}>
            Request revision
          </BrandSecondaryButton>
          <BrandPrimaryButton onClick={() => setDecision("approved")}>
            Approve
          </BrandPrimaryButton>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Profile logout button                                                     */
/* -------------------------------------------------------------------------- */

export function BrandLogoutButton() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`inline-flex h-11 w-full items-center justify-center rounded-lg border border-white/10 bg-white/[0.06] px-4 text-[16px] font-bold leading-5 ${B_FONT_BODY} text-[#fafaf9] transition-colors hover:bg-white/10`}
      >
        Log Out
      </button>
      <LogoutConfirmModal
        open={open}
        onCancel={() => setOpen(false)}
        onConfirm={() => {
          setOpen(false);
          window.location.assign("/api/auth/logout");
        }}
      />
    </>
  );
}

/* -------------------------------------------------------------------------- */
/*  Brand notifications (dark theme)                                          */
/* -------------------------------------------------------------------------- */

const BRAND_NOTIFICATION_ICONS: Record<
  NotificationIcon,
  { Icon: LucideIcon; tile: string }
> = {
  reward: { Icon: Coins, tile: "bg-[#fb7185]/20 text-[#fb7185]" },
  match: { Icon: Target, tile: "bg-[#d1fae5]/15 text-[#d1fae5]" },
  accepted: { Icon: CheckCheck, tile: "bg-[#fb7185] text-white" },
  performance: { Icon: TrendingUp, tile: "bg-[#ffddbf]/15 text-[#ffddbf]" },
  withdrawal: { Icon: Banknote, tile: "bg-[#d1fae5]/15 text-[#d1fae5]" },
  ending: { Icon: AlarmClock, tile: "bg-[#d1fae5]/15 text-[#d1fae5]" },
};

const NOTIFICATION_FILTERS = [
  { id: "all", label: "All" },
  { id: "unread", label: "Unread" },
  { id: "campaigns", label: "Campaigns" },
  { id: "earnings", label: "Earnings" },
] as const;

type NotificationFilter = (typeof NOTIFICATION_FILTERS)[number]["id"];

function BrandNotificationCard({
  notification,
  onMarkRead,
}: {
  notification: CreatorNotification;
  onMarkRead: (id: string) => void;
}) {
  const { Icon, tile } = BRAND_NOTIFICATION_ICONS[notification.icon];
  const cardClass = `flex w-full gap-4 rounded-2xl bg-white/5 px-5 py-3.5 text-left transition-colors ${
    notification.unread
      ? "border border-[#fb7185] hover:bg-white/[0.08]"
      : "border border-transparent"
  }`;

  const content = (
    <>
      <span
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${tile}`}
      >
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-start justify-between gap-2">
          <span
            className={`text-[18px] font-medium leading-[26px] ${B_FONT_BODY} ${B_TEXT}`}
          >
            {notification.title}
          </span>
          {notification.unread && (
            <>
              <span className="sr-only">Unread</span>
              <span
                className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#fb7185]"
                aria-hidden="true"
              />
            </>
          )}
        </span>
        <span
          className={`mt-1 block text-[14px] leading-5 ${B_FONT_BODY} text-white/50`}
        >
          {notification.body}
        </span>
        <span
          className={`mt-3 block text-[14px] leading-5 ${B_FONT_BODY} text-white/40`}
        >
          {notification.time}
        </span>
      </span>
    </>
  );

  if (notification.unread) {
    return (
      <button
        type="button"
        onClick={() => onMarkRead(notification.id)}
        className={cardClass}
      >
        {content}
      </button>
    );
  }

  return <article className={cardClass}>{content}</article>;
}

export function BrandNotificationsScreen() {
  const [notifications, setNotifications] =
    useState<CreatorNotification[]>(INITIAL_NOTIFICATIONS);
  const [filter, setFilter] = useState<NotificationFilter>("all");

  const unreadCount = notifications.filter(
    (notification) => notification.unread,
  ).length;

  const markRead = (id: string) =>
    setNotifications((prev) =>
      prev.map((notification) =>
        notification.id === id
          ? { ...notification, unread: false }
          : notification,
      ),
    );

  const markAllRead = () =>
    setNotifications((prev) =>
      prev.map((notification) => ({ ...notification, unread: false })),
    );

  const visible = notifications.filter((notification) => {
    if (filter === "unread") return notification.unread;
    if (filter === "campaigns" || filter === "earnings") {
      return notification.category === filter;
    }
    return true;
  });

  return (
    <div className="mx-auto max-w-2xl">
      <div className="flex items-center gap-3">
        <BrandBackButton href="/brand" />
        <h1
          className={`text-[22px] font-medium leading-[30px] ${B_FONT_DISPLAY} ${B_TEXT}`}
        >
          Notifications
        </h1>
        <div className="ml-auto flex items-center gap-3">
          {unreadCount > 0 && (
            <span
              className={`flex h-6 min-w-6 items-center justify-center rounded-full bg-[#fb7185] px-1.5 text-[16px] font-bold leading-6 ${B_FONT_BODY} text-white`}
            >
              {unreadCount}
            </span>
          )}
          <button
            type="button"
            onClick={markAllRead}
            disabled={unreadCount === 0}
            className={`text-[12px] font-bold leading-5 ${B_FONT_BODY} text-[#fb7185] transition-opacity hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-40`}
          >
            Mark all as read
          </button>
        </div>
      </div>

      <div className="mt-4 flex gap-2.5 overflow-x-auto pb-1">
        {NOTIFICATION_FILTERS.map(({ id, label }) => (
          <BrandFilterChip
            key={id}
            label={label}
            active={filter === id}
            onClick={() => setFilter(id)}
          />
        ))}
      </div>

      {visible.length > 0 ? (
        <div className="mt-6 flex flex-col gap-2">
          {visible.map((notification) => (
            <BrandNotificationCard
              key={notification.id}
              notification={notification}
              onMarkRead={markRead}
            />
          ))}
        </div>
      ) : (
        <div className="mt-10 flex flex-col items-center text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white/10 text-[#fafaf9]">
            <Bell className="h-8 w-8" aria-hidden="true" />
          </span>
          <h2
            className={`mt-5 text-[18px] font-medium leading-6 ${B_FONT_BODY} ${B_TEXT}`}
          >
            {filter === "unread" ? "You're all caught up!" : "No notifications"}
          </h2>
          <p className={`mt-1 text-[14px] leading-5 ${B_FONT_BODY} text-white/50`}>
            {filter === "unread"
              ? "No unread notifications"
              : "Nothing here yet."}
          </p>
        </div>
      )}
    </div>
  );
}
