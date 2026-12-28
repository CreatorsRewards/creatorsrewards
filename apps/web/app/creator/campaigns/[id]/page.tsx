import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Clapperboard } from "lucide-react";

import { ROUTES } from "@/lib/routes";

/* -------------------------------------------------------------------------- */
/*  Dummy data. TODO: replace with real fetches (campaign detail by id)       */
/* -------------------------------------------------------------------------- */

interface CampaignDetail {
  title: string;
  brand: string;
  matchPct: number;
  tags: string[];
  reward: string;
  duration: string;
  target: string;
  about: string;
  deliverables: string;
  deadlineText: string;
  liveViewsText: string;
}

const GLOWSKIN: CampaignDetail = {
  title: "GlowSkin UGC Campaign",
  brand: "GlowSkin Africa",
  matchPct: 94,
  tags: ["Beauty", "UGC"],
  reward: "₦32,500",
  duration: "7 days",
  target: "120K views",
  about:
    "Create authentic UGC content showcasing GlowSkin's new skincare line. Share your genuine experience with the product in a short-form video.",
  deliverables:
    "• 1 TikTok or Instagram Reel (30–60s)\n• Product must be visible and used\n• Include #GlowSkinPartner in caption",
  deadlineText: "⏰ 7 days remaining",
  liveViewsText: "👁 84.2K views so far",
};

const CAMPAIGN_DETAILS: Record<string, CampaignDetail> = {
  "glowskin-ugc": GLOWSKIN,
  "glowskin-ugc-2": GLOWSKIN,
  "techvault-app": {
    title: "TechVault App Launch",
    brand: "TechVault NG",
    matchPct: 78,
    tags: ["Tech", "Clipper"],
    reward: "₦18,000",
    duration: "5 days",
    target: "80K views",
    about:
      "Create short clips introducing the TechVault app launch. Show the app in action and highlight your favourite feature.",
    deliverables:
      "• 1 TikTok or Instagram Reel (15–45s)\n• App must be visible and used\n• Include #TechVaultPartner in caption",
    deadlineText: "⏰ 5 days remaining",
    liveViewsText: "👁 12.4K views so far",
  },
  "palmpay-nano": {
    title: "PalmPay Nano Push, Round 2",
    brand: "PalmPay Africa",
    matchPct: 88,
    tags: ["Finance", "Nano Influencer"],
    reward: "₦45,000",
    duration: "14 days",
    target: "50K views",
    about:
      "Create a short-form video for the PalmPay Nano Push, Round 2. Show a real use case and explain the benefit to your audience.",
    deliverables:
      "• 1 TikTok or Instagram Reel (20–45s)\n• App must be visible and used\n• Include #PalmPayPartner in caption",
    deadlineText: "⏰ 14 days remaining",
    liveViewsText: "👁 8.6K views so far",
  },
  "jollofmix-series": {
    title: "JollofMix Recipe Series",
    brand: "JollofMix Foods",
    matchPct: 86,
    tags: ["Food", "UGC"],
    reward: "₦28,000",
    duration: "10 days",
    target: "60K views",
    about:
      "Create a short cooking video using JollofMix seasoning. Show your recipe from start to finish and share how it tastes.",
    deliverables:
      "• 1 TikTok or Instagram Reel (30–60s)\n• JollofMix product must be visible and used\n• Include #JollofMixPartner in caption",
    deadlineText: "⏰ 10 days remaining",
    liveViewsText: "👁 6.2K views so far",
  },
  "palmpay-micro": {
    title: "PalmPay Micro Campaign",
    brand: "PalmPay Africa",
    matchPct: 88,
    tags: ["Finance", "UGC"],
    reward: "₦45,000",
    duration: "14 days",
    target: "50K views",
    about:
      "Create a short-form video for the PalmPay Micro Campaign. Highlight a quick, everyday way to use PalmPay.",
    deliverables:
      "• 1 TikTok or Instagram Reel (20–45s)\n• App must be visible and used\n• Include #PalmPayPartner in caption",
    deadlineText: "⏰ 14 days remaining",
    liveViewsText: "👁 52.3K views so far",
  },
};

/* -------------------------------------------------------------------------- */

export default async function CampaignDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const campaign = CAMPAIGN_DETAILS[id];

  if (!campaign) notFound();

  const stats = [
    { label: "Reward", value: campaign.reward },
    { label: "Duration", value: campaign.duration },
    { label: "Target", value: campaign.target },
  ];

  return (
    <div className="min-h-screen bg-(--figma-bg-page)">
      <div className="mx-auto max-w-2xl">
        {/* Header band */}
        <header className="rounded-3xl bg-(--figma-pink) p-6">
          <Link
            href={ROUTES.campaigns}
            aria-label="Back to campaigns"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-(--figma-bg-page) text-(--figma-text-primary) no-underline transition-opacity hover:opacity-80"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </Link>

          <div className="mt-4 flex items-start gap-3">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-(--figma-bg-page) text-(--figma-text-primary)">
              <Clapperboard className="h-6 w-6" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <h1 className="font-(family-name:--font-display) text-[22px] font-medium text-(--figma-text-primary)">
                {campaign.title}
              </h1>
              <div className="mt-1 flex items-center justify-between gap-2">
                <p className="text-[14px] font-(family-name:--font-body) text-(--figma-text-primary)">
                  {campaign.brand}
                </p>
                <span className="shrink-0 rounded-full bg-(--figma-bg-page) px-2.5 py-1 text-[14px] font-(family-name:--font-body) font-bold text-(--figma-text-primary)">
                  {campaign.matchPct}% MATCH
                </span>
              </div>
            </div>
          </div>
        </header>

        <div className="mt-6 space-y-6">
          <section>
            <h2 className="text-[16px] font-(family-name:--font-body) font-bold text-(--figma-text-primary)">
              About this campaign
            </h2>
            <p className="mt-1 text-[16px] leading-relaxed font-(family-name:--font-body) text-(--figma-text-primary)">
              {campaign.about}
            </p>
          </section>

          <section>
            <h2 className="text-[16px] font-(family-name:--font-body) font-bold text-(--figma-text-primary)">
              Deliverables
            </h2>
            <p className="mt-1 whitespace-pre-line text-[14px] leading-relaxed font-(family-name:--font-body) text-(--figma-text-primary)">
              {campaign.deliverables}
            </p>
          </section>

          <section className="grid grid-cols-3 gap-2 rounded-2xl border border-black/10 bg-(--figma-bg-page) px-3 py-4">
            {stats.map((stat) => (
              <div key={stat.label}>
                <p className="text-[14px] font-(family-name:--font-body) text-(--figma-text-primary)">
                  {stat.label}
                </p>
                <p className="mt-1 text-[16px] font-(family-name:--font-body) font-bold text-(--figma-text-primary)">
                  {stat.value}
                </p>
              </div>
            ))}
          </section>

          <div className="flex flex-wrap gap-3">
            {campaign.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-black/10 bg-(--figma-bg-page) px-2 py-1 text-[14px] font-(family-name:--font-body) text-(--figma-text-primary)"
              >
                {tag}
              </span>
            ))}
          </div>

          <div className="space-y-0.5 text-[14px] font-(family-name:--font-body) text-(--figma-text-primary)">
            <p>{campaign.deadlineText}</p>
            <p>{campaign.liveViewsText}</p>
          </div>

          <button
            type="button"
            className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-(--figma-pink) px-4 text-[16px] font-(family-name:--font-body) font-bold text-(--figma-text-primary) transition-opacity hover:opacity-90"
          >
            Apply to Campaign
          </button>
        </div>
      </div>
    </div>
  );
}
