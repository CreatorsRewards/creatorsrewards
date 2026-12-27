"use client";

import { useState } from "react";

import {
  MyActiveCampaignCard,
  MyAppliedCampaignCard,
  MyCampaignsEmptyState,
  MyCampaignTabs,
  MyCompletedCampaignCard,
  type ActiveMyCampaign,
  type AppliedMyCampaign,
  type CompletedMyCampaign,
  type MyCampaignTabId,
} from "../../components/creator/MyCampaignParts";

/* -------------------------------------------------------------------------- */
/*  Dummy data. TODO: replace with real fetches (creator campaigns)           */
/* -------------------------------------------------------------------------- */

const ACTIVE_CAMPAIGNS: ActiveMyCampaign[] = [
  {
    id: "glowskin-ugc",
    title: "GlowSkin UGC Campaign",
    brand: "GlowSkin Africa",
    meta: "3 days remaining · 3 TikTok videos",
    progressPct: 70,
    reward: "₦32,500",
  },
];

const APPLIED_CAMPAIGNS: AppliedMyCampaign[] = [
  {
    id: "techvault-app",
    title: "TechVault App Launch",
    brand: "TechVault NG",
    meta: "5 days remaining · 5 short clips",
    price: "₦18,000",
    icon: "tech",
  },
  {
    id: "jollofmix-series",
    title: "JollofMix Recipe Series",
    brand: "JollofMix Foods",
    meta: "10 days remaining · 4 cooking videos",
    price: "₦28,000",
    icon: "food",
  },
];

const COMPLETED_CAMPAIGNS: CompletedMyCampaign[] = [
  {
    id: "palmpay-micro",
    title: "PalmPay Micro Campaign",
    brand: "PalmPay Africa",
    finalViews: "52.3K views",
    payout: "₦45,000 paid",
  },
];

/* -------------------------------------------------------------------------- */

export default function MyCampaignsPage() {
  const [activeTab, setActiveTab] = useState<MyCampaignTabId>("active");

  const counts: Record<MyCampaignTabId, number> = {
    active: ACTIVE_CAMPAIGNS.length,
    applied: APPLIED_CAMPAIGNS.length,
    submitted: 0,
    completed: COMPLETED_CAMPAIGNS.length,
  };

  return (
    <div className="min-h-screen bg-(--figma-bg-page)">
      <div className="px-4 lg:px-10">
        <header className="mb-4">
          <h1 className="font-(family-name:--font-display) text-[28px] font-medium text-(--figma-text-primary)">
            My Campaigns
          </h1>
        </header>

        <MyCampaignTabs
          activeTab={activeTab}
          counts={counts}
          onChange={setActiveTab}
        />

        <section
          id="my-campaigns-panel"
          role="tabpanel"
          aria-labelledby={`my-campaigns-tab-${activeTab}`}
          className="mt-6"
        >
          {activeTab === "active" && (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {ACTIVE_CAMPAIGNS.map((campaign) => (
                <MyActiveCampaignCard key={campaign.id} campaign={campaign} />
              ))}
            </div>
          )}

          {activeTab === "applied" && (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {APPLIED_CAMPAIGNS.map((campaign) => (
                <MyAppliedCampaignCard key={campaign.id} campaign={campaign} />
              ))}
            </div>
          )}

          {activeTab === "submitted" && (
            <MyCampaignsEmptyState onViewActive={() => setActiveTab("active")} />
          )}

          {activeTab === "completed" && (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {COMPLETED_CAMPAIGNS.map((campaign) => (
                <MyCompletedCampaignCard
                  key={campaign.id}
                  campaign={campaign}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
