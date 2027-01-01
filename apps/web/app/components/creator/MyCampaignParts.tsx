import Link from "next/link";
import {
  CookingPot,
  CreditCard,
  GitPullRequest,
  Sparkles,
  TabletSmartphone,
} from "lucide-react";

import { campaignDetailHref, campaignWorkspaceHref } from "@/lib/routes";
import { EmptyState, StatusBadge } from "./CreatorPrimitives";

/* -------------------------------------------------------------------------- */
/*  Types                                                                     */
/* -------------------------------------------------------------------------- */

export type MyCampaignTabId = "active" | "applied" | "submitted" | "completed";

export const MY_CAMPAIGN_TABS: { id: MyCampaignTabId; label: string }[] = [
  { id: "active", label: "Active" },
  { id: "applied", label: "Applied" },
  { id: "submitted", label: "Submitted" },
  { id: "completed", label: "Completed" },
];

export interface ActiveMyCampaign {
  id: string;
  title: string;
  brand: string;
  meta: string;
  progressPct: number;
  reward: string;
}

export type AppliedCampaignIcon = "tech" | "food";

export interface AppliedMyCampaign {
  id: string;
  title: string;
  brand: string;
  meta: string;
  price: string;
  icon: AppliedCampaignIcon;
}

export interface CompletedMyCampaign {
  id: string;
  title: string;
  brand: string;
  finalViews: string;
  payout: string;
}

/* Figma design tokens */
const BORDER = "border border-black/10";
const CARD = `rounded-2xl ${BORDER} bg-(--figma-bg-page) p-4`;
const TEXT_PRIMARY = "text-(--figma-text-primary)";
const FONT_BODY = "font-(family-name:--font-body)";

/* -------------------------------------------------------------------------- */
/*  Tabs                                                                      */
/* -------------------------------------------------------------------------- */

export function MyCampaignTabs({
  activeTab,
  counts,
  onChange,
}: {
  activeTab: MyCampaignTabId;
  counts: Record<MyCampaignTabId, number>;
  onChange: (tab: MyCampaignTabId) => void;
}) {
  return (
    <div
      role="tablist"
      aria-label="My campaigns"
      className="flex gap-2 overflow-x-auto pb-2"
    >
      {MY_CAMPAIGN_TABS.map(({ id, label }) => {
        const isActive = activeTab === id;
        const tabClass = isActive
          ? `inline-flex shrink-0 items-center gap-1.5 rounded-full bg-(--figma-text-primary) px-3 py-2 ${FONT_BODY} text-[14px] font-bold text-white transition-colors`
          : `inline-flex shrink-0 items-center gap-1.5 rounded-full ${BORDER} bg-(--figma-bg-page) px-3 py-2 ${FONT_BODY} text-[14px] font-normal ${TEXT_PRIMARY} transition-colors hover:bg-white`;
        const countClass = isActive
          ? "flex h-5 min-w-5 items-center justify-center rounded-full bg-white/20 px-1.5 text-[11px] font-bold text-(--figma-bg-page)"
          : "flex h-5 min-w-5 items-center justify-center rounded-full bg-(--figma-pink) px-1.5 text-[11px] font-bold text-(--figma-text-primary)";

        return (
          <button
            key={id}
            id={`my-campaigns-tab-${id}`}
            type="button"
            role="tab"
            aria-selected={isActive}
            aria-controls="my-campaigns-panel"
            onClick={() => onChange(id)}
            className={tabClass}
          >
            {label}
            <span className={countClass}>{counts[id]}</span>
          </button>
        );
      })}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Active campaign card                                                      */
/* -------------------------------------------------------------------------- */

export function MyActiveCampaignCard({
  campaign,
}: {
  campaign: ActiveMyCampaign;
}) {
  const pct = Math.min(100, Math.max(0, campaign.progressPct));

  return (
    <article className={CARD}>
      <div className="flex items-start gap-3">
        <span
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-(--figma-pink) ${TEXT_PRIMARY}`}
        >
          <Sparkles className="h-[18px] w-[18px]" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <p
            className={`truncate text-[16px] ${FONT_BODY} font-bold ${TEXT_PRIMARY}`}
          >
            {campaign.title}
          </p>
          <p className={`text-[14px] ${FONT_BODY} ${TEXT_PRIMARY}`}>
            {campaign.brand}
          </p>
        </div>
        <StatusBadge status="Active" />
      </div>

      <p className={`mt-5 text-[14px] ${FONT_BODY} ${TEXT_PRIMARY}`}>
        {campaign.meta}
      </p>

      <div className="mt-5 flex items-center justify-between gap-3">
        <span className={`text-[14px] ${FONT_BODY} ${TEXT_PRIMARY}`}>
          Performance progress
        </span>
        <span className={`text-[14px] ${FONT_BODY} font-bold ${TEXT_PRIMARY}`}>
          {pct}% of target
        </span>
      </div>

      <div
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${campaign.title} progress`}
        className="mt-4 h-1.5 overflow-hidden rounded-full bg-black/10"
      >
        <div
          className="h-full rounded-full bg-(--figma-pink)"
          style={{ width: `${pct}%` }}
        />
      </div>

      <div className="mt-3 flex items-center justify-between gap-3">
        <span className={`text-[18px] font-medium ${FONT_BODY} ${TEXT_PRIMARY}`}>
          {campaign.reward}
        </span>
        <div className="flex items-center gap-4">
          <Link
            href={campaignWorkspaceHref(campaign.id)}
            className={`inline-flex items-center justify-center rounded-xl bg-(--figma-pink) px-4 py-3 text-[16px] ${FONT_BODY} font-bold ${TEXT_PRIMARY} no-underline transition-opacity hover:opacity-90`}
          >
            Submit →
          </Link>
          <Link
            href={campaignDetailHref(campaign.id)}
            className={`text-[16px] ${FONT_BODY} font-bold ${TEXT_PRIMARY} no-underline transition-opacity hover:opacity-70`}
          >
            View →
          </Link>
        </div>
      </div>
    </article>
  );
}

/* -------------------------------------------------------------------------- */
/*  Applied campaign card                                                     */
/* -------------------------------------------------------------------------- */

const APPLIED_ICON_STYLES: Record<
  AppliedCampaignIcon,
  { bg: string; Icon: typeof TabletSmartphone }
> = {
  tech: { bg: "bg-(--figma-brand-icon-bg)", Icon: TabletSmartphone },
  food: { bg: "bg-(--figma-verification-bg)", Icon: CookingPot },
};

export function MyAppliedCampaignCard({
  campaign,
}: {
  campaign: AppliedMyCampaign;
}) {
  const { bg, Icon } = APPLIED_ICON_STYLES[campaign.icon];

  return (
    <article className={CARD}>
      <div className="flex items-start gap-3">
        <span
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${bg} ${TEXT_PRIMARY}`}
        >
          <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <p
            className={`truncate text-[16px] ${FONT_BODY} font-bold ${TEXT_PRIMARY}`}
          >
            {campaign.title}
          </p>
          <p className={`text-[14px] ${FONT_BODY} ${TEXT_PRIMARY}`}>
            {campaign.brand}
          </p>
        </div>
        <StatusBadge status="Applied" />
      </div>

      <p className={`mt-5 text-[14px] ${FONT_BODY} ${TEXT_PRIMARY}`}>
        {campaign.meta}
      </p>

      <div className="mt-2 flex items-center justify-between gap-3">
        <span className={`text-[18px] font-medium ${FONT_BODY} ${TEXT_PRIMARY}`}>
          {campaign.price}
        </span>
        <Link
          href={campaignDetailHref(campaign.id)}
          className={`text-[14px] ${FONT_BODY} font-bold ${TEXT_PRIMARY} no-underline transition-opacity hover:opacity-70`}
        >
          View →
        </Link>
      </div>
    </article>
  );
}

/* -------------------------------------------------------------------------- */
/*  Completed campaign card                                                   */
/* -------------------------------------------------------------------------- */

export function MyCompletedCampaignCard({
  campaign,
}: {
  campaign: CompletedMyCampaign;
}) {
  return (
    <article className={CARD}>
      <div className="flex items-start gap-3">
        <span
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-(--figma-growth-pill) ${TEXT_PRIMARY}`}
        >
          <CreditCard className="h-5 w-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <p
            className={`truncate text-[16px] ${FONT_BODY} font-bold ${TEXT_PRIMARY}`}
          >
            {campaign.title}
          </p>
          <p className={`text-[14px] ${FONT_BODY} ${TEXT_PRIMARY}`}>
            {campaign.brand}
          </p>
        </div>
        <StatusBadge status="Completed" />
      </div>

      <div className="mt-4 border-t border-black/10" />

      <p className={`mt-2 text-[14px] ${FONT_BODY} ${TEXT_PRIMARY}`}>
        Final: {campaign.finalViews}
      </p>

      <div className="mt-3 flex items-center justify-between gap-3">
        <span
          className={`inline-flex items-center rounded-full bg-(--figma-growth-pill) px-3 py-1.5 text-[14px] ${FONT_BODY} font-bold ${TEXT_PRIMARY}`}
        >
          ✓ {campaign.payout}
        </span>
        <Link
          href={campaignDetailHref(campaign.id)}
          className={`text-[14px] ${FONT_BODY} font-bold ${TEXT_PRIMARY} no-underline transition-opacity hover:opacity-70`}
        >
          View Receipt →
        </Link>
      </div>
    </article>
  );
}

/* -------------------------------------------------------------------------- */
/*  Empty state                                                               */
/* -------------------------------------------------------------------------- */

export function MyCampaignsEmptyState({
  onViewActive,
}: {
  onViewActive: () => void;
}) {
  return (
    <EmptyState
      icon={<GitPullRequest className="h-8 w-8" aria-hidden="true" />}
      iconClassName="bg-(--figma-pink)"
      title="No submissions yet"
      body="Once you submit content for an active campaign, it'll show up here for review."
      action={{ label: "View Active Campaigns", onClick: onViewActive }}
    />
  );
}
