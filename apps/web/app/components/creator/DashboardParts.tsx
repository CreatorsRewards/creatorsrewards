import Link from "next/link";
import { Sparkles, Zap } from "lucide-react";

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
}

const naira = (n: number) => `₦${n.toLocaleString("en-NG")}`;
const compact = (n: number) =>
  new Intl.NumberFormat("en", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(n);

/* Figma design tokens */
const CARD_BG = "bg-white";
const CARD_BORDER = "border border-black/10";
const CARD_RADIUS = "rounded-3xl";
const TEXT_PRIMARY = "text-(--figma-text-primary)";
const TEXT_SECONDARY = "text-(--figma-text-primary)/70";
const PINK = "bg-(--figma-pink)";
const GROWTH_PILL_BG = "bg-(--figma-growth-pill)";
const VERIFICATION_BG = "bg-(--figma-verification-bg)";
const BRAND_ICON_BG = "bg-(--figma-brand-icon-bg)";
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
      className={`${CARD_RADIUS} ${CARD_BG} ${CARD_BORDER} p-4 shadow-sm ${className}`}
    >
      <p className={`text-[14px] ${FONT_BODY} ${TEXT_SECONDARY}`}>
        Total Earnings
      </p>
      <p className={`mt-1 ${FONT_DISPLAY} text-[36px] font-bold ${TEXT_PRIMARY}`}>
        {naira(data.total)}
      </p>
      <span
        className={`mt-3 inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold ${GROWTH_PILL_BG} text-(--figma-text-primary)`}
      >
        {up ? "↑" : "↓"} {Math.abs(data.changePct)}%
      </span>

      <div className="mt-6 grid grid-cols-3 gap-4 border-t border-black/10 pt-5">
        {stats.map((s) => (
          <div key={s.label}>
            <p className={`text-[16px] ${FONT_DISPLAY} font-bold ${TEXT_PRIMARY}`}>
              {s.value}
            </p>
            <p className={`text-[14px] ${FONT_BODY} ${TEXT_SECONDARY}`}>
              {s.label}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Verification banner                                                       */
/* -------------------------------------------------------------------------- */

export function VerificationBanner({
  href = "/creator/profile",
}: {
  href?: string;
}) {
  return (
    <section
      className={`flex items-center justify-between gap-4 rounded-2xl ${VERIFICATION_BG} px-4 py-3.5`}
    >
      <div className="flex items-start gap-2.5">
        <Zap className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
        <div>
          <p className={`text-[14px] ${FONT_BODY} font-bold ${TEXT_PRIMARY}`}>
            Complete verification
          </p>
          <p className={`text-[14px] ${FONT_BODY} ${TEXT_SECONDARY}`}>
            Unlock premium brand campaigns
          </p>
        </div>
      </div>
      <Link
        href={href}
        className={`shrink-0 text-[14px] ${FONT_BODY} font-bold ${TEXT_PRIMARY} no-underline hover:opacity-80`}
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
    <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${BRAND_ICON_BG} text-white`}>
      <Sparkles className="h-5 w-5" />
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
    <div className="mb-3 flex items-center justify-between">
      <h2 className={`text-[16px] ${FONT_BODY} font-bold ${TEXT_PRIMARY}`}>
        {title}
      </h2>
      {href && (
        <Link
          href={href}
          className="text-[14px] font-medium no-underline hover:opacity-80"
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
      className={`${CARD_RADIUS} ${CARD_BG} ${CARD_BORDER} block no-underline transition-shadow hover:shadow-md p-4`}
    >
      <div className="flex items-start gap-3">
        <CampaignIcon />
        <div className="min-w-0 flex-1">
          <p className={`truncate text-[16px] ${FONT_BODY} font-bold ${TEXT_PRIMARY}`}>
            {campaign.title}
          </p>
          <p className={`text-[14px] ${FONT_BODY} ${TEXT_SECONDARY}`}>
            {campaign.brand}
          </p>
        </div>
        <span className={`shrink-0 rounded-full border border-black/10 px-2.5 py-1 text-[14px] font-bold ${TEXT_PRIMARY}`}>
          {campaign.status}
        </span>
      </div>

      <div className="mt-4 flex items-center justify-between text-[14px]">
        <span className={`${TEXT_SECONDARY} ${FONT_BODY}`}>
          {campaign.views.toLocaleString("en-NG")} /{" "}
          {campaign.targetViews.toLocaleString("en-NG")} views
        </span>
        <span className="font-bold {TEXT_PRIMARY}">{pct}%</span>
      </div>
      <div
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${campaign.title} progress`}
        className="mt-2 h-[6px] overflow-hidden rounded-full bg-black/10"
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

  return (
    <Link
      href={`/creator/campaigns/${campaign.id}`}
      className={`${CARD_RADIUS} ${CARD_BG} ${CARD_BORDER} relative block p-4 no-underline transition-shadow hover:shadow-md`}
    >
      <span className="absolute -top-3 right-4 rounded-full ${PINK} px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-white">
        {campaign.matchPct}% match
      </span>

      <div className="flex items-center gap-3">
        <CampaignIcon />
        <div className="min-w-0">
          <p className={`truncate text-[16px] ${FONT_BODY} font-bold ${TEXT_PRIMARY}`}>
            {campaign.title}
          </p>
          <p className={`text-[14px] ${FONT_BODY} ${TEXT_SECONDARY}`}>
            {campaign.brand}
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {campaign.tags.map((tag) => (
          <span
            key={tag}
            className="rounded-full border border-black/10 bg-white px-3 py-1 text-[14px] font-medium text-(--figma-text-primary)"
          >
            {tag}
          </span>
        ))}
      </div>

      <div className="mt-4 grid grid-cols-3 gap-3 border-t border-black/10 pt-4">
        {details.map((d) => (
          <div key={d.label}>
            <p className={`text-[14px] ${FONT_BODY} ${TEXT_SECONDARY}`}>
              {d.label}
            </p>
            <p className={`mt-0.5 text-[16px] ${FONT_DISPLAY} font-bold ${TEXT_PRIMARY}`}>
              {d.value}
            </p>
          </div>
        ))}
      </div>

      <button
        className={`mt-4 w-full inline-flex items-center justify-center gap-2 rounded-full ${PINK} px-4 py-2 text-[16px] ${FONT_BODY} font-bold text-white transition-colors hover:opacity-90`}
      >
        View Campaign →
      </button>
    </Link>
  );
}
