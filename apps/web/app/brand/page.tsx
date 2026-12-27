import Link from "next/link";
import { Bell } from "lucide-react";

import {
  B_FONT_BODY,
  B_FONT_DISPLAY,
  B_TEXT,
  BrandCampaignCard,
  BrandStatsGrid,
} from "../components/brand/BrandParts";
import { brandCampaignById } from "@/lib/brand-data";

/* -------------------------------------------------------------------------- */
/*  Dummy data. TODO: replace with real fetches (brand, stats, campaigns)     */
/* -------------------------------------------------------------------------- */

const BRAND_NAME = "Glowskin Africa";

const STATS = [
  { value: "12", label: "Total Campaigns", sub: "3 active" },
  { value: "₦2.8M", label: "Total Spend", sub: "₦180k this month" },
  { value: "840k", label: "Total Reach", sub: "Views delivered" },
  { value: "2", label: "Pending reviews", sub: "Content submission" },
];

const ACTION_ITEMS = [
  {
    id: "review",
    text: "2 submissions awaiting content review",
    href: "/brand/campaigns?tab=reviews",
  },
  {
    id: "applications",
    text: "5 new applications — GlowSkin UGC",
    href: "/brand/campaigns?tab=applications",
  },
];

const ACTIVE_CAMPAIGN_IDS = ["glowskin-ugc", "awareness-drive", "q3-beauty"];
const UNREAD_NOTIFICATIONS = 2;

/* -------------------------------------------------------------------------- */

export default function BrandDashboardPage() {
  const campaigns = ACTIVE_CAMPAIGN_IDS.map((id) => brandCampaignById(id)).filter(
    (campaign): campaign is NonNullable<typeof campaign> => Boolean(campaign),
  );

  return (
    <div className="mx-auto max-w-2xl">
      {/* Header */}
      <header className="mb-5 flex items-start justify-between gap-3">
        <div>
          <p className={`text-[16px] leading-6 ${B_FONT_BODY} text-white/60`}>
            Brand Dashboard
          </p>
          <h1
            className={`text-[28px] font-medium leading-9 ${B_FONT_DISPLAY} ${B_TEXT}`}
          >
            {BRAND_NAME}
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/brand/notifications"
            aria-label={`Notifications (${UNREAD_NOTIFICATIONS} unread)`}
            className="relative flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/5 text-[#fafaf9] no-underline"
          >
            <Bell size={20} aria-hidden="true" />
            {UNREAD_NOTIFICATIONS > 0 && (
              <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#fb7185] px-1 text-[10px] font-bold text-white">
                {UNREAD_NOTIFICATIONS}
              </span>
            )}
          </Link>
          <Link
            href="/brand/profile"
            aria-label="Brand profile"
            className="flex h-11 w-11 items-center justify-center rounded-full bg-[#fb7185] text-[16px] font-bold text-white no-underline"
          >
            {BRAND_NAME.charAt(0)}
          </Link>
        </div>
      </header>

      <BrandStatsGrid stats={STATS} />

      <div className="mt-4 grid grid-cols-2 gap-3">
        <Link
          href="/brand/campaigns/new"
          className={`inline-flex h-12 items-center justify-center rounded-xl bg-[#fb7185] px-4 text-[16px] font-bold leading-5 ${B_FONT_BODY} text-white no-underline transition-opacity hover:opacity-90`}
        >
          + New Campaign
        </Link>
        <Link
          href="/brand/creators"
          className={`inline-flex h-12 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.08] px-4 text-[14px] leading-5 ${B_FONT_BODY} text-[#fafaf9] no-underline transition-colors hover:bg-white/[0.12]`}
        >
          Find creators
        </Link>
      </div>

      <section className="mt-4 rounded-2xl border border-[#fb7185]/20 bg-[#fb7185]/12 p-4">
        <div className="flex items-center justify-between gap-3">
          <h2
            className={`text-[18px] font-medium leading-6 ${B_FONT_BODY} ${B_TEXT}`}
          >
            Action required
          </h2>
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#fb7185] text-[11px] font-bold text-white">
            2
          </span>
        </div>
        <div className="mt-3 flex flex-col gap-2">
          {ACTION_ITEMS.map((item) => (
            <Link
              key={item.id}
              href={item.href}
              className={`flex items-center gap-2 text-[12px] leading-4 ${B_FONT_BODY} text-white/85 no-underline transition-colors hover:text-white`}
            >
              <span
                className="h-2 w-2 shrink-0 rounded-full bg-[#fb7185]"
                aria-hidden="true"
              />
              {item.text}
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-6">
        <h2
          className={`mb-3 text-[16px] font-bold leading-6 ${B_FONT_BODY} ${B_TEXT}`}
        >
          Active Campaigns
        </h2>
        <div className="flex flex-col gap-3">
          {campaigns.map((campaign) => (
            <BrandCampaignCard key={campaign.id} campaign={campaign} />
          ))}
        </div>
      </section>
    </div>
  );
}
