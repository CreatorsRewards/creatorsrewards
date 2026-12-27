import { notFound } from "next/navigation";

import { CampaignWorkspace } from "@/app/components/creator/WorkspaceParts";
import {
  isWorkspaceStage,
  type WorkspaceCampaign,
  type WorkspacePerformance,
} from "@/lib/workspace";

/* -------------------------------------------------------------------------- */
/*  Dummy data. TODO: replace with real fetches (campaign workflow by id)     */
/* -------------------------------------------------------------------------- */

const GLOWSKIN_PERFORMANCE: WorkspacePerformance = {
  views: 84200,
  targetViews: 120000,
  daysRemaining: 3,
  todayViews: "↑ 12.4K today",
  likes: "6.2K",
  comments: "6.2K",
  shares: "148",
};

const GLOWSKIN: Omit<WorkspaceCampaign, "id" | "defaultStage"> = {
  title: "GlowSkin UGC Campaign",
  brand: "GlowSkin Africa",
  type: "ugc",
  reward: "₦32,500",
  duration: "7 days",
  reminder:
    "📋 Reminder: product must be visible, include #GlowSkinPartner in caption",
  feedback:
    "The product isn't clearly visible in the first 5 seconds. Please reshoot with the product in frame from the start.",
  livePostUrl: "https://tiktok.com/@amaraokafor/video/glowskin-ugc",
  performance: GLOWSKIN_PERFORMANCE,
};

const WORKSPACE_CAMPAIGNS: Record<string, WorkspaceCampaign> = {
  "glowskin-ugc": {
    ...GLOWSKIN,
    id: "glowskin-ugc",
    defaultStage: "stage-1",
  },
  "glowskin-ugc-2": {
    ...GLOWSKIN,
    id: "glowskin-ugc-2",
    defaultStage: "application",
  },
  "techvault-app": {
    id: "techvault-app",
    title: "TechVault App Launch",
    brand: "TechVault NG",
    type: "clipper",
    defaultStage: "clip",
    reward: "₦18,000",
    duration: "5 days",
    sourceLink: "youtube.com/watch?v=techvault-launch",
    clipRules:
      "Clip must be 15–60s, include app UI, no reposting outside TikTok",
    livePostUrl: "https://tiktok.com/@amaraokafor/video/techvault-launch",
    performance: {
      views: 41200,
      targetViews: 80000,
      daysRemaining: 2,
      todayViews: "↑ 4.1K today",
      likes: "3.1K",
      comments: "2.4K",
      shares: "96",
    },
  },
  "palmpay-nano": {
    id: "palmpay-nano",
    title: "PalmPay Nano Push, Round 2",
    brand: "PalmPay Africa",
    type: "direct",
    defaultStage: "direct",
    reward: "₦45,000",
    duration: "14 days",
    platform: "Instagram",
    livePostUrl: "https://instagram.com/p/palmpay-nano",
    performance: {
      views: 28600,
      targetViews: 50000,
      daysRemaining: 9,
      todayViews: "↑ 2.8K today",
      likes: "2.1K",
      comments: "1.3K",
      shares: "74",
    },
  },
  "jollofmix-series": {
    id: "jollofmix-series",
    title: "JollofMix Recipe Series",
    brand: "JollofMix Foods",
    type: "ugc",
    defaultStage: "stage-1",
    reward: "₦28,000",
    duration: "10 days",
    reminder:
      "📋 Reminder: JollofMix product must be visible, include #JollofMixPartner in caption",
    feedback:
      "The brand asked for a clearer shot of the JollofMix pack in the opening seconds.",
    livePostUrl: "https://tiktok.com/@amaraokafor/video/jollofmix-series",
    performance: {
      views: 12400,
      targetViews: 60000,
      daysRemaining: 6,
      todayViews: "↑ 1.2K today",
      likes: "980",
      comments: "640",
      shares: "41",
    },
  },
  "palmpay-micro": {
    id: "palmpay-micro",
    title: "PalmPay Micro Campaign",
    brand: "PalmPay Africa",
    type: "direct",
    defaultStage: "performance",
    reward: "₦45,000",
    duration: "14 days",
    platform: "Instagram",
    livePostUrl: "https://instagram.com/p/palmpay-micro",
    performance: {
      views: 52300,
      targetViews: 50000,
      daysRemaining: 0,
      todayViews: "↑ 0 today",
      likes: "4.1K",
      comments: "2.8K",
      shares: "112",
    },
  },
};

/* -------------------------------------------------------------------------- */

export default async function CampaignWorkspacePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ stage?: string }>;
}) {
  const { id } = await params;
  const { stage } = await searchParams;
  const campaign = WORKSPACE_CAMPAIGNS[id];

  if (!campaign) notFound();

  const initialStage = isWorkspaceStage(stage) ? stage : campaign.defaultStage;

  return <CampaignWorkspace campaign={campaign} initialStage={initialStage} />;
}
