"use client";

import { useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import { CampaignMatchCard, type MatchedCampaign } from "../components/creator/DashboardParts";

const DISCOVERY_CAMPAIGNS: MatchedCampaign[] = [
  {
    id: "glowskin-ugc",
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

const FILTER_CHIPS = ["Recommended", "All", "UGC", "Clipping"];

export default function DiscoveryPage() {
  const [activeFilter, setActiveFilter] = useState<string>("Recommended");

  return (
    <div className="bg-(--figma-bg-page) min-h-screen">
      {/* Header */}
      <header className="mb-6 flex items-start justify-between lg:mb-8">
        <div className="flex flex-col gap-2">
          <h1 className="font-(family-name:--font-display) text-[28px] font-bold text-(--figma-text-primary)">
            Discover
          </h1>
          <div className="flex items-center gap-2 rounded-xl border border-black/10 bg-white px-3 py-2 w-full max-w-md">
            <Search className="h-5 w-5 shrink-0 text-black/40" />
            <input
              type="text"
              placeholder="Search campaigns, brands..."
              className="flex-1 text-[16px] font-(family-name:--font-body) text-(--figma-text-primary) outline-none placeholder:text-black/40"
              aria-label="Search campaigns"
            />
            <SlidersHorizontal className="h-5 w-5 shrink-0 text-black/40" />
          </div>
        </div>
      </header>

      {/* Filter chips */}
      <div className="flex gap-3 mb-6 overflow-x-auto pb-2 scrollbar-hide">
        {FILTER_CHIPS.map((chip) => {
          const isActive = activeFilter === chip;
          const chipClass = isActive
            ? "rounded-full px-4 py-2 text-[14px] font-bold bg-(--figma-pink) text-white"
            : "rounded-full px-4 py-2 text-[14px] font-bold bg-white border border-black/10 text-(--figma-text-primary)";
          return (
            <button
              key={chip}
              onClick={() => setActiveFilter(chip)}
              aria-pressed={isActive}
              className={chipClass}
            >
              {chip}
            </button>
          );
        })}
      </div>

      {/* Campaign cards */}
      <section>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {DISCOVERY_CAMPAIGNS.map((c) => (
            <CampaignMatchCard key={c.id} campaign={c} />
          ))}
        </div>
      </section>
    </div>
  );
}
