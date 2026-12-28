import {
  BrandCampaignsScreen,
  type CampaignTab,
} from "@/app/components/brand/BrandScreens";

const TABS: CampaignTab[] = [
  "active",
  "applications",
  "reviews",
  "completed",
  "draft",
];

export default async function BrandCampaignsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const { tab } = await searchParams;
  const initialTab = TABS.includes(tab as CampaignTab)
    ? (tab as CampaignTab)
    : "active";

  return <BrandCampaignsScreen initialTab={initialTab} />;
}
