import Link from "next/link";
import { Sparkles } from "lucide-react";

import { CategoryPill, MatchScoreChip, StatusBadge } from "./CreatorPrimitives";

/* -------------------------------------------------------------------------- */
/*  Types & formatting                                                        */
/* -------------------------------------------------------------------------- */

export interface EarningsSummary {
  total: number;
  changePct: number;
  views: number;
  campaigns: number;
  today: number;
}

export interface ActiveCampaign {
  id: string;
  title: string;
  brand: string;
  status: string;
  views: number;
  targetViews: number;
}

export interface MatchedCampaign {
  id: string;
  title: string;
  brand: string;
  matchPct: number;
  tags: string[];
  reward: string;
  duration: string;
  target: string;
  /** Progress toward the campaign target, 0–100. */
  progressPct: number;
}

const naira = (n: number) => `₦${n.toLocaleString("en-NG")}`;
const compact = (n: number) =>
  new Intl.NumberFormat("en", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(n);

/* Figma design tokens */
const TEXT_PRIMARY = "text-(--figma-text-primary)";
const TEXT_SECONDARY = "text-(--figma-text-primary)/60";
const PINK = "bg-(--figma-pink)";
const VERIFICATION_BG = "bg-(--figma-verification-bg)";
const FONT_BODY = "font-(family-name:--font-body)";
const FONT_DISPLAY = "font-(family-name:--font-display)";

/* -------------------------------------------------------------------------- */
/*  Earnings                                                                  */
/* -------------------------------------------------------------------------- */

export function EarningsCard({
  data,
  className = "",
}: {
  data: EarningsSummary;
  className?: string;
}) {
  const up = data.changePct >= 0;
  const stats = [
    { value: compact(data.views), label: "Views" },
    { value: String(data.campaigns), label: "Campaigns" },
    { value: `₦${compact(data.today)}`, label: "Today" },
  ];

  return (
    <section
      className={`rounded-2xl bg-(--figma-text-primary) p-6 ${className}`}
    >
      <p
        className={`text-[14px] leading-5 ${FONT_BODY} text-(--figma-bg-page)/60`}
      >
        Total Earnings
      </p>
      <p
        className={`mt-0.5 ${FONT_DISPLAY} text-[36px] font-bold leading-[44px] text-(--figma-bg-page)`}
      >
        {naira(data.total)}
      </p>
      <span
        className={`mt-0.5 inline-flex items-center gap-1 rounded-full bg-(--figma-growth-pill)/20 px-3 py-1 text-[11px] font-bold leading-[14px] ${FONT_BODY} text-(--figma-growth-pill)`}
      >
        {up ? "↑" : "↓"} {Math.abs(data.changePct)}%
      </span>

      <div className="mt-3 border-t border-(--figma-bg-page)/15 pt-1.5">
        <div className="grid grid-cols-3 gap-2">
          {stats.map((s) => (
            <div key={s.label}>
              <p
                className={`text-[16px] font-bold leading-6 ${FONT_BODY} text-(--figma-bg-page)`}
              >
                {s.value}
              </p>
              <p
                className={`text-[14px] leading-5 ${FONT_BODY} text-(--figma-bg-page)/60`}
              >
                {s.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Verification banner                                                       */
/* -------------------------------------------------------------------------- */

export function VerificationBanner({
  href = "/creator/profile/verification",
}: {
  href?: string;
}) {
  return (
    <section
      className={`flex items-center justify-between gap-4 rounded-xl ${VERIFICATION_BG} px-4 py-3.5`}
    >
      <div>
        <p className={`text-[14px] font-bold leading-5 ${FONT_BODY} ${TEXT_PRIMARY}`}>
          ⚡ Complete verification
        </p>
        <p className={`text-[14px] leading-5 ${FONT_BODY} ${TEXT_SECONDARY}`}>
          Unlock premium brand campaigns
        </p>
      </div>
      <Link
        href={href}
        className={`shrink-0 text-[14px] leading-5 ${FONT_BODY} font-bold ${TEXT_PRIMARY} no-underline hover:opacity-80`}
      >
        Fix →
      </Link>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Campaign icon tile                                                        */
/* -------------------------------------------------------------------------- */

function CampaignIcon() {
  return (
    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-(--figma-growth-pill) text-(--figma-pink)">
      <Sparkles className="h-5 w-5" aria-hidden="true" />
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/*  Section header                                                            */
/* -------------------------------------------------------------------------- */

export function SectionHeader({
  title,
  href,
}: {
  title: string;
  href?: string;
}) {
  return (
    <div className="mb-3 flex items-center justify-between gap-3">
      <h2 className={`text-[16px] font-bold leading-6 ${FONT_BODY} ${TEXT_PRIMARY}`}>
        {title}
      </h2>
      {href && (
        <Link
          href={href}
          className={`text-[14px] leading-5 ${FONT_BODY} text-(--figma-pink) no-underline transition-opacity hover:opacity-80`}
        >
          See all →
        </Link>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Active campaign (progress)                                                */
/* -------------------------------------------------------------------------- */

export function ActiveCampaignCard({ campaign }: { campaign: ActiveCampaign }) {
  const pct = Math.min(
    100,
    Math.round((campaign.views / campaign.targetViews) * 100),
  );

  return (
    <Link
      href={`/creator/campaigns/${campaign.id}`}
      className="block rounded-2xl border border-black/10 bg-(--figma-bg-page) p-4 pb-6 no-underline transition-shadow hover:shadow-md"
    >
      <div className="flex items-start gap-3">
        <span
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${PINK} ${TEXT_PRIMARY}`}
        >
          <Sparkles className="h-4 w-4" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <p
            className={`truncate text-[16px] font-bold leading-6 ${FONT_BODY} ${TEXT_PRIMARY}`}
          >
            {campaign.title}
          </p>
          <p className={`text-[14px] leading-5 ${FONT_BODY} ${TEXT_SECONDARY}`}>
            {campaign.brand}
          </p>
        </div>
        <StatusBadge status={campaign.status} />
      </div>

      <div
        className={`mt-3 flex items-center justify-between text-[14px] leading-5 ${FONT_BODY}`}
      >
        <span className={TEXT_SECONDARY}>
          {campaign.views.toLocaleString("en-NG")} /{" "}
          {campaign.targetViews.toLocaleString("en-NG")} views
        </span>
        <span className="font-bold text-(--figma-pink)">{pct}%</span>
      </div>
      <div
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${campaign.title} progress`}
        className="mt-2 h-1.5 overflow-hidden rounded-full bg-black/10"
      >
        <div
          className="h-full rounded-full bg-(--figma-pink)"
          style={{ width: `${pct}%` }}
        />
      </div>
    </Link>
  );
}

/* -------------------------------------------------------------------------- */
/*  Recommended campaign                                                      */
/* -------------------------------------------------------------------------- */

export function CampaignMatchCard({
  campaign,
}: {
  campaign: MatchedCampaign;
}) {
  const details = [
    { label: "Reward", value: campaign.reward },
    { label: "Duration", value: campaign.duration },
    { label: "Target", value: campaign.target },
  ];
  const pct = Math.min(100, Math.max(0, campaign.progressPct));

  return (
    <Link
      href={`/creator/campaigns/${campaign.id}`}
      className="relative block rounded-2xl border border-black/10 bg-(--figma-bg-page) p-4 pt-10 no-underline transition-shadow hover:shadow-md"
    >
      <span className="absolute right-3 top-2">
        <MatchScoreChip pct={campaign.matchPct} />
      </span>

      <div className="flex items-center gap-3">
        <CampaignIcon />
        <div className="min-w-0">
          <p
            className={`truncate text-[16px] font-bold leading-6 ${FONT_BODY} ${TEXT_PRIMARY}`}
          >
            {campaign.title}
          </p>
          <p className={`text-[14px] leading-5 ${FONT_BODY} ${TEXT_SECONDARY}`}>
            {campaign.brand}
          </p>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        {campaign.tags.map((tag) => (
          <CategoryPill key={tag} label={tag} />
        ))}
      </div>

      <div className="mt-4 grid grid-cols-3 gap-3">
        {details.map((d) => (
          <div key={d.label}>
            <p className={`text-[14px] leading-5 ${FONT_BODY} ${TEXT_SECONDARY}`}>
              {d.label}
            </p>
            <p
              className={`mt-0.5 text-[16px] font-bold leading-6 ${FONT_BODY} ${TEXT_PRIMARY}`}
            >
              {d.value}
            </p>
          </div>
        ))}
      </div>

      <div
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${campaign.title} progress`}
        className="mt-3 h-1.5 overflow-hidden rounded-full bg-black/10"
      >
        <div
          className="h-full rounded-full bg-(--figma-pink)"
          style={{ width: `${pct}%` }}
        />
      </div>

      <span
        className={`mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl ${PINK} px-4 text-[16px] font-bold leading-5 ${FONT_BODY} ${TEXT_PRIMARY}`}
      >
        View Campaign →
      </span>
    </Link>
  );
}
