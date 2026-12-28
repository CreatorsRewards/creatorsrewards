import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft, UploadCloud } from "lucide-react";

import type {
  BrandCampaignSummary,
  BrandCreator,
} from "@/lib/brand-data";

/* Figma brand design tokens (dark theme) */
export const B_FONT_BODY = "font-(family-name:--font-body)";
export const B_FONT_DISPLAY = "font-(family-name:--font-display)";
export const B_TEXT = "text-[#fafaf9]";
export const B_MUTED = "text-[#fafaf9]/60";
export const B_FAINT = "text-[#fafaf9]/40";
export const B_PINK_TEXT = "text-[#fb7185]";
export const B_CARD = "rounded-2xl bg-white/5";
export const B_CARD_BORDER = "rounded-2xl border border-white/10 bg-white/5";
export const B_FIELD =
  "h-12 w-full rounded-lg border border-white/10 bg-white/[0.08] px-4 text-[16px] leading-6 font-(family-name:--font-body) text-[#fafaf9] outline-none transition-colors placeholder:text-white/30 focus:border-[#fb7185] [color-scheme:dark]";
export const B_LABEL = `text-[14px] leading-5 ${B_FONT_BODY} text-[#fafaf9]/90`;
export const B_PRIMARY_BUTTON = `inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-transparent bg-[#fb7185] px-4 text-[16px] leading-5 ${B_FONT_BODY} font-bold text-[#fafaf9] no-underline transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40`;
export const B_SECONDARY_BUTTON = `inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.08] px-4 text-[16px] leading-5 ${B_FONT_BODY} font-bold text-[#fafaf9] no-underline transition-colors hover:bg-white/[0.12]`;

/* -------------------------------------------------------------------------- */
/*  Header / navigation pieces                                                */
/* -------------------------------------------------------------------------- */

export function BrandBackButton({
  href,
  onClick,
}: {
  href?: string;
  onClick?: () => void;
}) {
  const className =
    "flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-[#fafaf9] no-underline transition-opacity hover:opacity-80";

  if (href) {
    return (
      <Link href={href} aria-label="Go back" className={className}>
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Go back"
      className={className}
    >
      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
    </button>
  );
}

export function BrandPageHeading({
  title,
  icon,
  backHref,
  action,
}: {
  title: string;
  icon?: ReactNode;
  backHref?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-2.5">
        {backHref ? (
          <BrandBackButton href={backHref} />
        ) : (
          icon && (
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-[#fafaf9]">
              {icon}
            </span>
          )
        )}
        <h1
          className={`truncate text-[28px] font-medium leading-9 ${B_FONT_DISPLAY} ${B_TEXT}`}
        >
          {title}
        </h1>
      </div>
      {action}
    </div>
  );
}

export function BrandProgressSegments({
  step,
  total,
}: {
  step: number;
  total: number;
}) {
  return (
    <div className="flex gap-1" aria-hidden="true">
      {Array.from({ length: total }, (_, index) => (
        <span
          key={index}
          className={`h-1 flex-1 rounded-full ${
            index < step ? "bg-[#fb7185]" : "bg-white/10"
          }`}
        />
      ))}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Buttons / fields                                                          */
/* -------------------------------------------------------------------------- */

export function BrandPrimaryButton({
  children,
  onClick,
  disabled = false,
  type = "button",
  href,
}: {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  type?: "button" | "submit";
  href?: string;
}) {
  if (href) {
    return (
      <Link href={href} className={B_PRIMARY_BUTTON}>
        {children}
      </Link>
    );
  }
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={B_PRIMARY_BUTTON}
    >
      {children}
    </button>
  );
}

export function BrandSecondaryButton({
  children,
  href,
  onClick,
  disabled = false,
}: {
  children: ReactNode;
  href?: string;
  onClick?: () => void;
  disabled?: boolean;
}) {
  if (href) {
    return (
      <Link href={href} className={B_SECONDARY_BUTTON}>
        {children}
      </Link>
    );
  }
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={B_SECONDARY_BUTTON}
    >
      {children}
    </button>
  );
}

export function BrandField({
  id,
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  inputMode,
  error,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: "text" | "email" | "url" | "date";
  inputMode?: "text" | "email" | "url" | "numeric";
  error?: string | null;
}) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className={B_LABEL}>
        {label}
      </label>
      <input
        id={id}
        name={id}
        type={type}
        inputMode={inputMode}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-invalid={Boolean(error)}
        className={`${B_FIELD} ${error ? "border-red-500 focus:border-red-500" : ""}`}
      />
      {error && (
        <p className="text-[12px] leading-4 text-red-400">{error}</p>
      )}
    </div>
  );
}

export function BrandTextarea({
  id,
  label,
  value,
  onChange,
  placeholder,
  rows = 3,
}: {
  id: string;
  label?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
}) {
  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label htmlFor={id} className={B_LABEL}>
          {label}
        </label>
      )}
      <textarea
        id={id}
        rows={rows}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="min-h-[100px] w-full resize-y rounded-lg border border-white/10 bg-white/[0.08] p-4 text-[16px] leading-6 font-(family-name:--font-body) text-[#fafaf9] outline-none transition-colors placeholder:text-white/30 focus:border-[#fb7185]"
      />
    </div>
  );
}

export function BrandUploadBox({
  id,
  title,
  onFileChange,
}: {
  id: string;
  title: string;
  onFileChange?: (fileName: string | null) => void;
}) {
  return (
    <label
      htmlFor={id}
      className="flex min-h-[96px] cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl bg-white/5 px-4 py-4 text-center transition-colors hover:bg-white/[0.08]"
    >
      <input
        id={id}
        type="file"
        accept="image/*"
        className="sr-only"
        onChange={(event) =>
          onFileChange?.(event.target.files?.[0]?.name ?? null)
        }
      />
      <UploadCloud className="h-6 w-6 text-[#fafaf9]/70" aria-hidden="true" />
      <span className={`text-[14px] leading-5 ${B_FONT_BODY} text-[#fafaf9]/80`}>
        {title}
      </span>
    </label>
  );
}

export function BrandDocUploadRow({
  id,
  title,
  hint,
  fileName,
  onFileChange,
}: {
  id: string;
  title: string;
  hint: string;
  fileName?: string | null;
  onFileChange: (fileName: string | null) => void;
}) {
  return (
    <div className={`flex items-center justify-between gap-3 ${B_CARD} p-4`}>
      <div className="min-w-0">
        <p className={`truncate text-[16px] font-bold leading-6 ${B_FONT_BODY} ${B_TEXT}`}>
          {fileName ?? title}
        </p>
        <p className={`text-[12px] leading-4 ${B_FONT_BODY} text-white/40`}>
          {hint}
        </p>
      </div>
      <label
        htmlFor={id}
        className={`inline-flex h-9 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-white/10 px-4 text-[14px] font-bold leading-5 ${B_FONT_BODY} text-[#fafaf9] transition-colors hover:bg-white/[0.15]`}
      >
        <input
          id={id}
          type="file"
          accept="image/*,.pdf"
          className="sr-only"
          onChange={(event) =>
            onFileChange(event.target.files?.[0]?.name ?? null)
          }
        />
        Upload
      </label>
    </div>
  );
}

export function BrandOptionButton({
  label,
  active,
  onClick,
  emoji,
  description,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
  emoji?: string;
  description?: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`flex w-full items-center gap-3 rounded-2xl border px-4 py-3 text-left transition-colors ${
        active
          ? "border-[#fb7185] bg-[#fb7185]/15"
          : "border-white/10 bg-white/5 hover:bg-white/[0.07]"
      }`}
    >
      {emoji && (
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-[16px]">
          {emoji}
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span
          className={`block text-[16px] font-bold leading-6 ${B_FONT_BODY} ${B_TEXT}`}
        >
          {label}
        </span>
        {description && (
          <span className={`block text-[12px] leading-4 ${B_FONT_BODY} text-white/50`}>
            {description}
          </span>
        )}
      </span>
      {active && (
        <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#fb7185]" aria-hidden="true" />
      )}
    </button>
  );
}

export function BrandFilterChip({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`inline-flex h-9 shrink-0 items-center justify-center rounded-full px-3.5 text-[14px] font-bold leading-5 ${B_FONT_BODY} transition-colors ${
        active
          ? "bg-[#fb7185] text-white"
          : "border border-white/10 bg-white/[0.08] text-white/60 hover:bg-white/[0.12]"
      }`}
    >
      {label}
    </button>
  );
}

/* -------------------------------------------------------------------------- */
/*  Status badge                                                              */
/* -------------------------------------------------------------------------- */

const BRAND_STATUS_TONES: Record<string, string> = {
  Active: "bg-[#d1fae5]/15 text-[#d1fae5]",
  Completed: "bg-white/10 text-white/70",
  Application: "bg-[#bae6fd]/15 text-[#bae6fd]",
  Draft: "bg-white/10 text-white/60",
  Pending: "bg-[#ffddbf]/15 text-[#ffddbf]",
};

export function BrandStatusBadge({ status }: { status: string }) {
  const tone =
    BRAND_STATUS_TONES[status] ?? "bg-white/10 text-white/70";
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-[12px] font-bold leading-4 ${B_FONT_BODY} ${tone}`}
    >
      {status}
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/*  Stats                                                                     */
/* -------------------------------------------------------------------------- */

export function BrandStatsGrid({
  stats,
}: {
  stats: { value: string; label: string; sub: string }[];
}) {
  return (
    <div className="grid grid-cols-2 gap-3">
      {stats.map((stat) => (
        <div key={stat.label} className={`${B_CARD} p-4`}>
          <p
            className={`text-[28px] font-medium leading-9 ${B_FONT_DISPLAY} ${B_TEXT}`}
          >
            {stat.value}
          </p>
          <p
            className={`mt-2 text-[11px] font-semibold leading-4 ${B_FONT_BODY} text-white/80`}
          >
            {stat.label}
          </p>
          <p className={`text-[11px] leading-4 ${B_FONT_BODY} text-white/40`}>
            {stat.sub}
          </p>
        </div>
      ))}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Campaign card                                                             */
/* -------------------------------------------------------------------------- */

export function BrandCampaignCard({
  campaign,
}: {
  campaign: BrandCampaignSummary;
}) {
  const spent = `₦${campaign.spent.toLocaleString("en-NG")}`;
  const budget = `₦${campaign.budget.toLocaleString("en-NG")}`;
  const pct = Math.min(100, Math.max(0, campaign.progressPct));

  return (
    <Link
      href={`/brand/campaigns/${campaign.id}`}
      className={`block ${B_CARD} p-4 no-underline transition-colors hover:bg-white/[0.07]`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p
            className={`truncate text-[16px] font-bold leading-6 ${B_FONT_BODY} ${B_TEXT}`}
          >
            {campaign.title}
          </p>
          <p className={`mt-0.5 text-[11px] leading-4 ${B_FONT_BODY} text-white/50`}>
            {campaign.creators} creators - {campaign.submissions} submissions
          </p>
        </div>
        <BrandStatusBadge status={campaign.status} />
      </div>

      <div
        className={`mt-4 flex items-center justify-between text-[11px] leading-4 ${B_FONT_BODY} text-white/60`}
      >
        <span>
          {spent}/{budget} budget
        </span>
        <span>{pct}%</span>
      </div>
      <div
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${campaign.title} budget progress`}
        className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10"
      >
        <div
          className="h-full rounded-full bg-[#fb7185]"
          style={{ width: `${pct}%` }}
        />
      </div>
      {campaign.reach && (
        <p className={`mt-2 text-[11px] leading-4 ${B_FONT_BODY} text-white/40`}>
          Reach: {campaign.reach}
        </p>
      )}
    </Link>
  );
}

/* -------------------------------------------------------------------------- */
/*  Creator card                                                              */
/* -------------------------------------------------------------------------- */

export function BrandCreatorCard({ creator }: { creator: BrandCreator }) {
  return (
    <article className={`flex items-center gap-4 ${B_CARD} p-4`}>
      <span
        className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#fb7185] text-[30px] font-bold leading-none ${B_FONT_BODY} text-white`}
      >
        {creator.initial}
      </span>
      <div className="min-w-0 flex-1">
        <p
          className={`truncate text-[16px] font-bold leading-6 ${B_FONT_BODY} ${B_TEXT}`}
        >
          {creator.name}
        </p>
        <p className={`text-[11px] font-bold leading-4 ${B_FONT_BODY} text-white/60`}>
          {creator.role}
        </p>
        <p
          className={`mt-2 truncate text-[11px] leading-4 ${B_FONT_BODY} text-white/60`}
        >
          {creator.avgViews} avg · {creator.engagement} eng. ·{" "}
          {creator.campaigns} campaigns
        </p>
      </div>
      <div className="flex shrink-0 flex-col items-center">
        <span
          className={`flex h-11 w-11 items-center justify-center rounded-xl bg-[#fb7185] text-[16px] font-bold leading-6 ${B_FONT_BODY} text-white`}
        >
          {creator.score}
        </span>
        <span className={`mt-1 text-[9px] font-medium leading-3 ${B_FONT_BODY} text-white/40`}>
          Score
        </span>
      </div>
    </article>
  );
}
