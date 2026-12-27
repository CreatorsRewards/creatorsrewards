import Link from "next/link";
import { Bell } from "lucide-react";

import {
  ActiveCampaignCard,
  CampaignMatchCard,
  EarningsCard,
  SectionHeader,
  VerificationBanner,
  type ActiveCampaign,
  type EarningsSummary,
  type MatchedCampaign,
} from "../components/creator/DashboardParts";

/* The greeting depends on the time of day, so don't cache this page at build time */
export const dynamic = "force-dynamic";

/* -------------------------------------------------------------------------- */
/*  Dummy data. TODO: replace with real fetches (user, earnings, campaigns)   */
/* -------------------------------------------------------------------------- */

const CREATOR_NAME = "Amara Okafor";

const EARNINGS: EarningsSummary = {
  total: 128450,
  changePct: 18.4,
  views: 84200,
  campaigns: 4,
  today: 24500,
};

const ACTIVE_CAMPAIGNS: ActiveCampaign[] = [
  {
    id: "glowskin-ugc",
    title: "GlowSkin UGC Campaign",
    brand: "GlowSkin Africa",
    status: "Active",
    views: 84200,
    targetViews: 120000,
  },
];

const RECOMMENDED: MatchedCampaign[] = [
  {
    id: "glowskin-ugc-2",
    title: "GlowSkin UGC Campaign",
    brand: "GlowSkin Africa",
    matchPct: 94,
    tags: ["Beauty", "UGC"],
    reward: "₦32,500",
    duration: "7 days",
    target: "120K views",
  },
  {
    id: "techvault-app",
    title: "TechVault App Launch",
    brand: "TechVault NG",
    matchPct: 78,
    tags: ["Tech", "Clipper"],
    reward: "₦18,000",
    duration: "5 days",
    target: "80K views",
  },
  {
    id: "palmpay-nano",
    title: "PalmPay Nano Push, Round 2",
    brand: "PalmPay Africa",
    matchPct: 88,
    tags: ["Finance", "Nano Influencer"],
    reward: "₦45,000",
    duration: "14 days",
    target: "50K views",
  },
];

/* -------------------------------------------------------------------------- */

function getGreeting() {
  const hour =
    Number(
      new Intl.DateTimeFormat("en-GB", {
        hour: "numeric",
        hour12: false,
        timeZone: "Africa/Lagos",
      }).format(new Date()),
    ) % 24;
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export default function CreatorDashboardPage() {
  return (
    <div className="bg-(--figma-bg-page) min-h-screen">
      {/* Header */}
      <header className="mb-6 flex items-start justify-between lg:mb-8 px-4 lg:px-10">
        <div>
          <p className="text-[14px] font-(family-name:--font-body) text-(--figma-text-primary)">
            {getGreeting()} 👋
          </p>
          <h1 className="font-(family-name:--font-display) text-[22px] font-bold text-(--figma-text-primary) lg:text-[28px]">
            {CREATOR_NAME}
          </h1>
        </div>
        <Link
          href="/creator/notifications"
          aria-label="Notifications"
          className="relative flex h-10 w-10 items-center justify-center rounded-full border border-black/10 bg-white text-(--figma-text-primary) shadow-sm"
        >
          <Bell size={18} />
          <span className="absolute right-1 top-1 h-3 w-3 rounded-full bg-(--figma-pink) text-[9px] font-bold text-white flex items-center justify-center border border-white">
            3
          </span>
        </Link>
      </header>

      <div className="px-4 lg:px-10">
        <EarningsCard data={EARNINGS} className="lg:col-span-2" />

        <VerificationBanner />

        <section className="mt-6 lg:order-2">
          <SectionHeader title="Campaigns for you" href="/creator/campaigns" />
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {RECOMMENDED.map((c) => (
              <CampaignMatchCard key={c.id} campaign={c} />
            ))}
          </div>
        </section>

        <section className="mt-6">
          <SectionHeader title="Active campaigns" href="/creator/campaigns" />
          <div className="mt-4 flex flex-col gap-3">
            {ACTIVE_CAMPAIGNS.map((c) => (
              <ActiveCampaignCard key={c.id} campaign={c} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
