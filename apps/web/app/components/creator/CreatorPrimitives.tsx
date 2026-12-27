import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

/* Figma design tokens */
const TEXT_PRIMARY = "text-(--figma-text-primary)";
const FONT_BODY = "font-(family-name:--font-body)";

/* -------------------------------------------------------------------------- */
/*  Status Badge (Figma: Status Badge component set 2033:63)                  */
/* -------------------------------------------------------------------------- */

export type StatusTone = "mint" | "sky" | "peach" | "pink" | "neutral";

const STATUS_TONES: Record<string, StatusTone> = {
  active: "mint",
  approved: "mint",
  completed: "mint",
  done: "mint",
  applied: "sky",
  pending: "sky",
  processing: "sky",
  "under review": "peach",
  "revision requested": "peach",
  rejected: "pink",
  "not qualified": "neutral",
};

const STATUS_TONE_CLASSES: Record<StatusTone, string> = {
  mint: "border-transparent bg-(--figma-growth-pill)",
  sky: "border-transparent bg-(--figma-brand-icon-bg)",
  peach: "border-transparent bg-(--figma-verification-bg)",
  pink: "border-transparent bg-(--figma-pink)",
  neutral: "border-black/20 bg-(--figma-bg-page)",
};

export function StatusBadge({
  status,
  tone,
  className = "",
}: {
  status: string;
  tone?: StatusTone;
  className?: string;
}) {
  const resolvedTone =
    tone ?? STATUS_TONES[status.trim().toLowerCase()] ?? "neutral";

  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full border px-2 py-1 text-[14px] ${FONT_BODY} font-bold ${TEXT_PRIMARY} ${STATUS_TONE_CLASSES[resolvedTone]} ${className}`}
    >
      {status}
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/*  Category Pill (Figma: 2035:68)                                            */
/* -------------------------------------------------------------------------- */

export function CategoryPill({
  label,
  className = "",
}: {
  label: string;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center rounded-full border border-black/15 bg-(--figma-bg-page) px-2 py-1 text-[14px] ${FONT_BODY} ${TEXT_PRIMARY} ${className}`}
    >
      {label}
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/*  Match Score Chip (Figma: 2035:78)                                         */
/* -------------------------------------------------------------------------- */

export function MatchScoreChip({
  pct,
  variant = "solid",
  className = "",
}: {
  pct: number;
  variant?: "solid" | "surface";
  className?: string;
}) {
  const bg =
    variant === "surface" ? "bg-(--figma-bg-page)" : "bg-(--figma-pink)";

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full ${bg} px-2 py-1 text-[14px] ${FONT_BODY} font-bold uppercase ${TEXT_PRIMARY} ${className}`}
    >
      {pct}% MATCH
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/*  Empty State (Figma: 2076:1256)                                            */
/* -------------------------------------------------------------------------- */

export function EmptyState({
  icon,
  iconClassName = "bg-(--figma-brand-icon-bg)",
  title,
  body,
  action,
  className = "",
}: {
  icon: ReactNode;
  iconClassName?: string;
  title: string;
  body: string;
  action?: { label: string; href?: string; onClick?: () => void };
  className?: string;
}) {
  const actionClass = `mt-5 inline-flex items-center justify-center rounded-xl border border-(--figma-text-primary) bg-(--figma-bg-page) px-4 py-3 text-[16px] ${FONT_BODY} font-bold ${TEXT_PRIMARY} transition-colors hover:bg-white`;

  return (
    <div className={`flex flex-col items-center px-4 py-10 text-center ${className}`}>
      <span
        className={`flex h-16 w-16 items-center justify-center rounded-2xl ${iconClassName} ${TEXT_PRIMARY}`}
      >
        {icon}
      </span>
      <h2 className={`mt-5 text-[18px] ${FONT_BODY} font-medium ${TEXT_PRIMARY}`}>
        {title}
      </h2>
      <p className={`mt-2 max-w-[294px] text-[16px] ${FONT_BODY} ${TEXT_PRIMARY}/60`}>
        {body}
      </p>
      {action &&
        (action.href ? (
          <Link href={action.href} className={`${actionClass} no-underline`}>
            {action.label}
          </Link>
        ) : (
          <button
            type="button"
            onClick={action.onClick}
            className={actionClass}
          >
            {action.label}
          </button>
        ))}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Progress Segment Back Button (Figma: 2133:633)                            */
/* -------------------------------------------------------------------------- */

export function ProgressBackButton({
  href,
  onClick,
  label = "Go back",
  className = "",
}: {
  href?: string;
  onClick?: () => void;
  label?: string;
  className?: string;
}) {
  const classes = `flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-(--figma-bg-page) ${TEXT_PRIMARY} no-underline transition-opacity hover:opacity-80 ${className}`;

  if (href) {
    return (
      <Link href={href} aria-label={label} className={classes}>
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={`${classes} border-0`}
    >
      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
    </button>
  );
}
