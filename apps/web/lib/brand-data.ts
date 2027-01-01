export type BrandCampaignStatus = "Active" | "Application" | "Completed" | "Draft";

export interface BrandCampaignSummary {
  id: string;
  title: string;
  status: BrandCampaignStatus;
  creators: number;
  submissions: number;
  budget: number;
  spent: number;
  progressPct: number;
  reach?: string;
}

export type BrandCreatorRoleKey = "ugc" | "clipper" | "micro" | "nano";

export interface BrandCreator {
  id: string;
  name: string;
  initial: string;
  role: "UGC Creator" | "Clipper" | "Micro Influencer" | "Nano Influencer";
  roleKey: BrandCreatorRoleKey;
  niches: string[];
  avgViews: string;
  engagement: string;
  campaigns: number;
  score: number;
}

export interface BrandSubmission {
  id: string;
  creator: string;
  initial: string;
  campaign: string;
  status: string;
  platform: string;
  submitted: string;
  postDate: string;
  views: string;
  engagement: string;
  checklist: string[];
}

/* Dummy data. TODO: replace with real fetches (brand campaigns/creators/submissions). */

export const BRAND_CAMPAIGNS: BrandCampaignSummary[] = [
  {
    id: "glowskin-ugc",
    title: "GlowSkin UGC Campaign",
    status: "Active",
    creators: 4,
    submissions: 3,
    budget: 500000,
    spent: 180000,
    progressPct: 36,
    reach: "84.2k",
  },
  {
    id: "q3-beauty",
    title: "Q3 Beauty Campaign",
    status: "Completed",
    creators: 8,
    submissions: 8,
    budget: 800000,
    spent: 740000,
    progressPct: 100,
    reach: "312k",
  },
  {
    id: "summerglow-launch",
    title: "SummerGlow Launch",
    status: "Draft",
    creators: 0,
    submissions: 0,
    budget: 200000,
    spent: 0,
    progressPct: 0,
  },
  {
    id: "awareness-drive",
    title: "Awareness Drive",
    status: "Application",
    creators: 0,
    submissions: 0,
    budget: 300000,
    spent: 0,
    progressPct: 0,
  },
];

export const BRAND_CREATORS: BrandCreator[] = [
  {
    id: "amaka-okafor",
    name: "Amaka Okafor",
    initial: "A",
    role: "UGC Creator",
    roleKey: "ugc",
    niches: ["beauty"],
    avgViews: "28.4k",
    engagement: "35%",
    campaigns: 4,
    score: 94,
  },
  {
    id: "chika-eze",
    name: "Chika Eze",
    initial: "C",
    role: "Micro Influencer",
    roleKey: "micro",
    niches: ["beauty", "fashion"],
    avgViews: "42k",
    engagement: "7%",
    campaigns: 2,
    score: 88,
  },
  {
    id: "emeka-diallo",
    name: "Emeka Diallo",
    initial: "E",
    role: "Clipper",
    roleKey: "clipper",
    niches: ["tech"],
    avgViews: "78k",
    engagement: "90%",
    campaigns: 10,
    score: 79,
  },
  {
    id: "fatima-bello",
    name: "Fatima Bello",
    initial: "F",
    role: "Nano Influencer",
    roleKey: "nano",
    niches: ["fashion", "beauty"],
    avgViews: "10k",
    engagement: "50%",
    campaigns: 8,
    score: 87,
  },
  {
    id: "kelechi-obi",
    name: "Kelechi Obi",
    initial: "K",
    role: "UGC Creator",
    roleKey: "ugc",
    niches: ["tech"],
    avgViews: "220k",
    engagement: "60%",
    campaigns: 1,
    score: 76,
  },
];

export const BRAND_SUBMISSIONS: Record<string, BrandSubmission> = {
  "amaka-okafor": {
    id: "amaka-okafor",
    creator: "Amara Okafor",
    initial: "A",
    campaign: "GlowSkin UGC Campaign",
    status: "Pending",
    platform: "TikTok",
    submitted: "Submitted Sep 3",
    postDate: "Posted Sep 3",
    views: "12.4K",
    engagement: "89%",
    checklist: [
      "Correct format (vertical 9:16)",
      "Mentions @glowskin",
      "Uses #GlowSkinAfrica",
      "Duration within 30–60 seconds",
      "Posted on TikTok",
    ],
  },
  "chika-eze": {
    id: "chika-eze",
    creator: "Chika Eze",
    initial: "C",
    campaign: "GlowSkin UGC Campaign",
    status: "Pending",
    platform: "Instagram",
    submitted: "Submitted Sep 2",
    postDate: "Posted Sep 2",
    views: "15K",
    engagement: "9.2%",
    checklist: [
      "Correct format (vertical 9:16)",
      "Mentions @glowskin",
      "Uses #GlowSkinAfrica",
      "Duration within 30–60 seconds",
      "Posted on Instagram",
    ],
  },
};

export function brandCampaignById(id: string): BrandCampaignSummary | undefined {
  return BRAND_CAMPAIGNS.find((campaign) => campaign.id === id);
}

export function brandSubmissionById(id: string): BrandSubmission | undefined {
  return BRAND_SUBMISSIONS[id];
}

export function brandSubmissionList(): BrandSubmission[] {
  return Object.values(BRAND_SUBMISSIONS);
}
