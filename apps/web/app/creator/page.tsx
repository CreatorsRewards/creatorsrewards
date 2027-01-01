import Link from "next/link";
import { Bell } from "lucide-react";

import { INITIAL_NOTIFICATIONS } from "@/lib/notifications";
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
const UNREAD_NOTIFICATIONS = INITIAL_NOTIFICATIONS.filter(
  (notification) => notification.unread,
).length;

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
    progressPct: 70,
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
    progressPct: 70,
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
    progressPct: 70,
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
    <div className="min-h-screen bg-(--figma-bg-page)">
      <div className="mx-auto max-w-2xl">
        {/* Header */}
        <header className="mb-6 flex items-start justify-between gap-3">
          <div>
            <p className="text-[14px] leading-5 font-(family-name:--font-body) text-(--figma-text-primary)/60">
              {getGreeting()} 👋
            </p>
            <h1 className="font-(family-name:--font-display) text-[22px] font-medium leading-[30px] text-(--figma-text-primary)">
              {CREATOR_NAME}
            </h1>
          </div>
          <Link
            href="/creator/notifications"
            aria-label="Notifications"
            className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-black/10 bg-(--figma-bg-page) text-(--figma-text-primary)"
          >
            <Bell size={20} aria-hidden="true" />
            {UNREAD_NOTIFICATIONS > 0 && (
              <span className="absolute right-[7px] top-[7px] flex h-3 w-3 items-center justify-center rounded-full bg-(--figma-pink) text-[9px] font-bold leading-none text-(--figma-text-primary)">
                {UNREAD_NOTIFICATIONS}
              </span>
            )}
          </Link>
        </header>

        <EarningsCard data={EARNINGS} />

        <div className="mt-4">
          <VerificationBanner />
        </div>

        <div className="mt-4">
          {ACTIVE_CAMPAIGNS.map((campaign) => (
            <ActiveCampaignCard key={campaign.id} campaign={campaign} />
          ))}
        </div>

        <section className="mt-5">
          <SectionHeader title="Campaigns for you" href="/discovery" />
          <div className="grid gap-4 sm:grid-cols-2">
            {RECOMMENDED.map((campaign) => (
              <CampaignMatchCard key={campaign.id} campaign={campaign} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
