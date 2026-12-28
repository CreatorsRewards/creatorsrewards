import { TrendingUp } from "lucide-react";

import {
  B_FONT_BODY,
  B_TEXT,
  BrandCampaignCard,
  BrandPageHeading,
  BrandStatsGrid,
} from "@/app/components/brand/BrandParts";
import { brandCampaignById, type BrandCampaignSummary } from "@/lib/brand-data";

const ANALYTICS_STATS = [
  { value: "24M", label: "Total Views", sub: "+24% vs last month" },
  { value: "1.8M", label: "Total Reach", sub: "+18% vs last month" },
  { value: "8.7%", label: "Avg Engagement", sub: "+2.1% vs last month" },
  { value: "₦21M", label: "Total Spend", sub: "All campaigns" },
];

const OVERVIEW_METRICS = [
  { value: "680K", label: "Views", sub: "Sep - Now" },
  { value: "65%", label: "Engagements", sub: "Sep - Now" },
  { value: "8", label: "Creators", sub: "Sep - Now" },
  { value: "3.2x", label: "ROI", sub: "Sep - Now" },
];

export default function BrandAnalyticsPage() {
  const campaigns = ["glowskin-ugc", "awareness-drive", "q3-beauty"]
    .map((id) => brandCampaignById(id))
    .filter((campaign): campaign is BrandCampaignSummary => Boolean(campaign));

  return (
    <div className="mx-auto max-w-2xl">
      <BrandPageHeading
        title="Analytics"
        icon={<TrendingUp className="h-4 w-4" aria-hidden="true" />}
      />

      <div className="mt-5">
        <BrandStatsGrid stats={ANALYTICS_STATS} />
      </div>

      <section className="mt-4 rounded-xl border border-[#fb7185]/10 bg-[#fb7185]/5 p-4">
        <h2
          className={`text-[18px] font-medium leading-6 ${B_FONT_BODY} ${B_TEXT}`}
        >
          Views Over Time
        </h2>
        <dl className="mt-3 grid grid-cols-2 gap-4">
          {OVERVIEW_METRICS.map((metric) => (
            <div key={metric.label}>
              <dd
                className={`text-[14px] font-bold leading-5 ${B_FONT_BODY} ${B_TEXT}`}
              >
                {metric.value}{" "}
                <span className="font-normal text-white/60">
                  {metric.label}
                </span>
              </dd>
              <dt className={`text-[11px] leading-4 ${B_FONT_BODY} text-white/40`}>
                {metric.sub}
              </dt>
            </div>
          ))}
        </dl>
      </section>

      <section className="mt-6">
        <h2
          className={`mb-3 text-[16px] font-bold leading-6 ${B_FONT_BODY} ${B_TEXT}`}
        >
          Campaign Performance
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
