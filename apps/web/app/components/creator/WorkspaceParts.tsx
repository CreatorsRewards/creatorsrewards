"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import {
  AlarmClock,
  Check,
  CheckCheck,
  Hourglass,
  MessageCircle,
  Pencil,
  Scissors,
  Share2,
  ThumbsUp,
  Video,
} from "lucide-react";

import { ROUTES, campaignDetailHref } from "@/lib/routes";
import type { WorkspaceCampaign, WorkspaceStage } from "@/lib/workspace";
import { CategoryPill, ProgressBackButton } from "./CreatorPrimitives";

/* Figma design tokens */
const TEXT_PRIMARY = "text-(--figma-text-primary)";
const FONT_BODY = "font-(family-name:--font-body)";
const FONT_DISPLAY = "font-(family-name:--font-display)";
const CARD = "rounded-2xl border border-black/10 bg-(--figma-bg-page)";

/* -------------------------------------------------------------------------- */
/*  Header                                                                    */
/* -------------------------------------------------------------------------- */

const HEADER_TONES = {
  pink: "bg-(--figma-pink)",
  peach: "bg-(--figma-verification-bg)",
  sky: "bg-(--figma-brand-icon-bg)",
  mint: "bg-(--figma-growth-pill)",
} as const;

export type HeaderTone = keyof typeof HEADER_TONES;

export function StagePill({ label }: { label: string }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full bg-(--figma-bg-page) px-3 py-1 text-[14px] leading-5 ${FONT_BODY} font-bold ${TEXT_PRIMARY}`}
    >
      {label}
    </span>
  );
}

export function WorkspaceHeader({
  tone,
  backHref,
  title,
  subtitle,
  pill,
}: {
  tone: HeaderTone;
  backHref: string;
  title: string;
  subtitle?: string;
  pill?: string;
}) {
  return (
    <header
      className={`-mx-6 -mt-6 rounded-none px-6 pb-7 pt-8 lg:mx-auto lg:mt-0 lg:max-w-2xl lg:rounded-3xl lg:p-6 ${HEADER_TONES[tone]}`}
    >
      <div className="mx-auto max-w-2xl">
        <div className="flex items-start justify-between gap-3">
          <ProgressBackButton href={backHref} label="Back" />
          {pill && <StagePill label={pill} />}
        </div>
        <h1
          className={`mt-4 text-[22px] font-medium leading-[30px] ${FONT_DISPLAY} ${TEXT_PRIMARY}`}
        >
          {title}
        </h1>
        {subtitle && (
          <p className={`mt-0.5 text-[14px] leading-5 ${FONT_BODY} ${TEXT_PRIMARY}`}>
            {subtitle}
          </p>
        )}
      </div>
    </header>
  );
}

/* -------------------------------------------------------------------------- */
/*  Buttons / fields                                                          */
/* -------------------------------------------------------------------------- */

function ActionButton({
  children,
  onClick,
  disabled = false,
  href,
  external = false,
  secondary = false,
}: {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  href?: string;
  external?: boolean;
  secondary?: boolean;
}) {
  const base = `inline-flex h-11 w-full items-center justify-center rounded-xl px-4 text-[16px] leading-5 ${FONT_BODY} font-bold ${TEXT_PRIMARY} no-underline transition-opacity`;
  const variant = secondary
    ? "border border-(--figma-text-primary) bg-(--figma-bg-page) hover:bg-white"
    : "border border-transparent bg-(--figma-pink) hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40";
  const className = `${base} ${variant}`;

  if (href) {
    if (external) {
      return (
        <a
          href={href}
          target="_blank"
          rel="noreferrer"
          className={className}
        >
          {children}
        </a>
      );
    }
    return (
      <Link href={href} className={className}>
        {children}
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={className}
    >
      {children}
    </button>
  );
}

function LinkField({
  label,
  placeholder,
  value,
  onChange,
}: {
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="flex flex-col gap-1">
      <span className={`text-[14px] leading-5 ${FONT_BODY} ${TEXT_PRIMARY}`}>
        {label}
      </span>
      <input
        type="url"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="h-12 w-full rounded-lg border border-black/20 bg-(--figma-bg-page) px-4 text-[16px] leading-6 font-(family-name:--font-body) text-(--figma-text-primary) outline-none placeholder:text-black/50 focus:border-(--figma-pink)"
      />
    </label>
  );
}

/* -------------------------------------------------------------------------- */
/*  Upload zone, reminder, caption                                            */
/* -------------------------------------------------------------------------- */

export function UploadZone({
  id,
  icon,
  title,
  hint,
  onFileChange,
}: {
  id: string;
  icon: ReactNode;
  title: string;
  hint: string;
  onFileChange?: (fileName: string | null) => void;
}) {
  const [fileName, setFileName] = useState<string | null>(null);

  return (
    <label
      htmlFor={id}
      className="flex min-h-[180px] cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-black/20 bg-(--figma-bg-page) px-6 py-4 text-center transition-colors hover:border-black/40 focus-within:border-(--figma-pink)"
    >
      <input
        id={id}
        type="file"
        accept="video/*"
        className="sr-only"
        onChange={(event) => {
          const name = event.target.files?.[0]?.name ?? null;
          setFileName(name);
          onFileChange?.(name);
        }}
      />
      <span className={TEXT_PRIMARY}>{icon}</span>
      <span
        className={`text-[16px] leading-6 ${FONT_BODY} ${
          fileName ? TEXT_PRIMARY : `${TEXT_PRIMARY}/60`
        }`}
      >
        {fileName ?? title}
      </span>
      <span className={`text-[14px] leading-5 ${FONT_BODY} ${TEXT_PRIMARY}/40`}>
        {hint}
      </span>
    </label>
  );
}

export function BriefReminder({ text }: { text: string }) {
  return (
    <p className={`text-[14px] leading-5 ${FONT_BODY} ${TEXT_PRIMARY}/60`}>
      {text}
    </p>
  );
}

export function CaptionField({
  label = "CAPTION / NOTES",
  placeholder,
  value,
  onChange,
}: {
  label?: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="flex flex-col gap-2">
      <span className={`text-[14px] leading-5 ${FONT_BODY} ${TEXT_PRIMARY}`}>
        {label}
      </span>
      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        rows={3}
        className="min-h-[90px] w-full resize-y rounded-lg border border-black/20 bg-(--figma-bg-page) p-4 text-[16px] leading-6 font-(family-name:--font-body) text-(--figma-text-primary) outline-none placeholder:text-black/50 focus:border-(--figma-pink)"
      />
    </label>
  );
}

/* -------------------------------------------------------------------------- */
/*  Status view (Revision Requested / Approved)                               */
/* -------------------------------------------------------------------------- */

export function StatusPanel({
  kind,
  brand,
  feedback,
  onContinue,
  onResubmit,
}: {
  kind: "feedback" | "approved";
  brand: string;
  feedback?: string;
  onContinue?: () => void;
  onResubmit?: () => void;
}) {
  const approved = kind === "approved";

  return (
    <div>
      <div className="flex flex-col items-center text-center">
        <span
          className={`flex h-[72px] w-[72px] items-center justify-center rounded-full ${
            approved ? "bg-(--figma-growth-pill)" : "bg-(--figma-verification-bg)"
          } ${TEXT_PRIMARY}`}
        >
          {approved ? (
            <CheckCheck className="h-8 w-8" aria-hidden="true" />
          ) : (
            <Pencil className="h-8 w-8" aria-hidden="true" />
          )}
        </span>
        <h2
          className={`mt-6 text-[22px] font-medium leading-[30px] ${FONT_DISPLAY} ${TEXT_PRIMARY}`}
        >
          {approved ? "Approved!" : "Revision Requested"}
        </h2>
        <p
          className={`mt-1 max-w-[294px] text-[16px] leading-6 ${FONT_BODY} ${TEXT_PRIMARY}/60`}
        >
          {approved ? `${brand} loved your content` : "The brand has feedback for you"}
        </p>
      </div>

      <div className={`mt-6 w-full ${CARD} p-4 text-center`}>
        <p className={`text-[14px] leading-5 ${FONT_BODY} ${TEXT_PRIMARY}/60`}>
          {approved ? "WHAT'S NEXT" : `FEEDBACK FROM ${brand.toUpperCase()}`}
        </p>
        <p
          className={`mt-2 ${FONT_BODY} ${TEXT_PRIMARY}/90 ${
            approved ? "text-[16px] leading-6" : "text-[14px] leading-5"
          }`}
        >
          {approved
            ? "Post your content live, then come back and submit the link so we can start tracking performance."
            : (feedback ?? "The brand has requested changes to your submission.")}
        </p>
      </div>

      {!approved && (
        <p
          className={`mt-2 text-[14px] leading-5 ${FONT_BODY} ${TEXT_PRIMARY}/60`}
        >
          You can resubmit anytime before the deadline.
        </p>
      )}

      <div className="mt-8">
        {approved ? (
          <ActionButton onClick={onContinue}>Continue to Stage 2</ActionButton>
        ) : (
          <ActionButton onClick={onResubmit}>Resubmit Content</ActionButton>
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Live link form (UGC Stage 2)                                              */
/* -------------------------------------------------------------------------- */

export function LiveLinkForm({
  onSubmit,
}: {
  onSubmit: () => void;
}) {
  const [link, setLink] = useState("");

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3 rounded-xl bg-(--figma-growth-pill)/15 px-4 py-3">
        <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
        <div>
          <p className={`text-[14px] font-bold leading-5 ${FONT_BODY} ${TEXT_PRIMARY}`}>
            Draft approved!
          </p>
          <p className={`text-[14px] leading-5 ${FONT_BODY} ${TEXT_PRIMARY}/70`}>
            Now submit your live post link
          </p>
        </div>
      </div>

      <LinkField
        label="LIVE POST LINK"
        placeholder="https://tiktok.com/@yourhandle/video/..."
        value={link}
        onChange={setLink}
      />

      <p className={`text-[14px] leading-5 ${FONT_BODY} ${TEXT_PRIMARY}/60`}>
        Paste the direct link to your published TikTok or Instagram post.
      </p>

      <div className="flex items-center gap-3 rounded-xl border border-black/10 bg-(--figma-bg-page) px-4 py-3">
        <AlarmClock className="h-5 w-5 shrink-0" aria-hidden="true" />
        <p className={`text-[14px] leading-5 ${FONT_BODY} ${TEXT_PRIMARY}/70`}>
          Performance tracking starts the moment you submit
        </p>
      </div>

      <div className="pt-4">
        <ActionButton disabled={!link.trim()} onClick={onSubmit}>
          Submit Live Link
        </ActionButton>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Performance view                                                          */
/* -------------------------------------------------------------------------- */

export function PerformanceCards({
  campaign,
  backHref,
}: {
  campaign: WorkspaceCampaign;
  backHref: string;
}) {
  const perf = campaign.performance ?? {
    views: 0,
    targetViews: 1,
    daysRemaining: 0,
    todayViews: "↑ 0 today",
    likes: "0",
    comments: "0",
    shares: "0",
  };
  const pct = Math.min(
    100,
    Math.round((perf.views / Math.max(1, perf.targetViews)) * 100),
  );
  const caption =
    `${perf.views.toLocaleString("en-NG")} / ${perf.targetViews.toLocaleString("en-NG")} views` +
    (perf.daysRemaining > 0 ? ` · ${perf.daysRemaining} days remaining` : "");

  const engagement = [
    { label: "Likes", value: perf.likes, Icon: ThumbsUp },
    { label: "Comments", value: perf.comments, Icon: MessageCircle },
    { label: "Shares", value: perf.shares, Icon: Share2 },
  ];

  return (
    <div className="space-y-4">
      <section className="rounded-2xl bg-(--figma-text-primary) p-4">
        <p className={`text-[14px] leading-5 ${FONT_BODY} text-(--figma-bg-page)/60`}>
          Total Views
        </p>
        <p
          className={`mt-1 ${FONT_DISPLAY} text-[36px] font-bold leading-[44px] text-(--figma-bg-page)`}
        >
          {perf.views.toLocaleString("en-NG")}
        </p>
        <span className="mt-2 inline-flex items-center rounded-full bg-(--figma-growth-pill)/20 px-3 py-1 text-[11px] font-bold leading-[14px] text-(--figma-growth-pill)">
          {perf.todayViews}
        </span>
      </section>

      <section className={`${CARD} p-4`}>
        <div className="flex items-center justify-between gap-3">
          <p className={`text-[14px] leading-5 ${FONT_BODY} ${TEXT_PRIMARY}/60`}>
            Progress to target
          </p>
          <p className={`text-[16px] font-bold leading-6 ${FONT_BODY} ${TEXT_PRIMARY}`}>
            {pct}%
          </p>
        </div>
        <div
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Progress to target"
          className="mt-4 h-2 overflow-hidden rounded-full bg-black/10"
        >
          <div
            className="h-full rounded-full bg-(--figma-pink)"
            style={{ width: `${pct}%` }}
          />
        </div>
        <p className={`mt-3 text-[14px] leading-5 ${FONT_BODY} ${TEXT_PRIMARY}/60`}>
          {caption}
        </p>
      </section>

      <section className="pt-2">
        <h2 className={`text-[16px] font-bold leading-6 ${FONT_BODY} ${TEXT_PRIMARY}`}>
          Engagement
        </h2>
        <dl className="mt-3 flex items-start gap-8">
          {engagement.map(({ label, value, Icon }) => (
            <div key={label}>
              <dd className={`text-[16px] font-bold leading-6 ${FONT_BODY} ${TEXT_PRIMARY}`}>
                {value}
              </dd>
              <dt
                className={`flex items-center gap-1 text-[14px] leading-5 ${FONT_BODY} ${TEXT_PRIMARY}/60`}
              >
                {label}
                <Icon className="h-4 w-4" aria-hidden="true" />
              </dt>
            </div>
          ))}
        </dl>
      </section>

      <div className="pt-4">
        <ActionButton
          href={campaign.livePostUrl ?? backHref}
          external={Boolean(campaign.livePostUrl)}
          secondary
        >
          View Live Post ↗
        </ActionButton>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Application status view                                                   */
/* -------------------------------------------------------------------------- */

export function ApplicationStatusPanel({
  title,
  brand,
  reward,
  duration,
  browseHref = ROUTES.discovery,
}: {
  title: string;
  brand: string;
  reward: string;
  duration: string;
  browseHref?: string;
}) {
  return (
    <div>
      <div className="flex flex-col items-center text-center">
        <span className="flex h-[72px] w-[72px] items-center justify-center rounded-full bg-(--figma-brand-icon-bg) text-(--figma-text-primary)">
          <Hourglass className="h-8 w-8" aria-hidden="true" />
        </span>
        <h2
          className={`mt-6 text-[22px] font-medium leading-[30px] ${FONT_DISPLAY} ${TEXT_PRIMARY}`}
        >
          Application Pending
        </h2>
        <p
          className={`mt-1 max-w-[294px] text-[16px] leading-6 ${FONT_BODY} ${TEXT_PRIMARY}/60`}
        >
          {brand} is reviewing your application
        </p>
      </div>

      <div className={`mt-6 flex w-full items-center gap-3 ${CARD} p-4`}>
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-(--figma-pink) text-[18px]">
          ✨
        </span>
        <div className="min-w-0 flex-1">
          <p
            className={`truncate text-[16px] font-bold leading-6 ${FONT_BODY} ${TEXT_PRIMARY}`}
          >
            {title}
          </p>
          <p className={`text-[14px] leading-5 ${FONT_BODY} ${TEXT_PRIMARY}/60`}>
            {reward} · {duration}
          </p>
        </div>
      </div>

      <p className={`mt-4 text-[14px] leading-5 ${FONT_BODY} ${TEXT_PRIMARY}/60`}>
        You&apos;ll get a notification the moment there&apos;s a decision.
      </p>

      <div className="mt-8">
        <ActionButton href={browseHref} secondary>
          Browse Other Campaigns
        </ActionButton>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Clipper rules                                                             */
/* -------------------------------------------------------------------------- */

export function ClipperRules({
  sourceLink,
  rules,
}: {
  sourceLink?: string;
  rules?: string;
}) {
  return (
    <div>
      <div className={`${CARD} p-4`}>
        <p className={`text-[14px] font-bold leading-5 ${FONT_BODY} ${TEXT_PRIMARY}`}>
          📎 Source content
        </p>
        <p className={`mt-1 text-[14px] leading-5 ${FONT_BODY} ${TEXT_PRIMARY}`}>
          {sourceLink ?? "—"}
        </p>
      </div>
      <p className={`mt-2 px-1 text-[14px] leading-5 ${FONT_BODY} ${TEXT_PRIMARY}/70`}>
        {rules ??
          "Clip must be 15–60s, include app UI, no reposting outside TikTok"}
      </p>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Direct post form (Micro & Nano)                                           */
/* -------------------------------------------------------------------------- */

export function DirectPostForm({
  platform = "Instagram",
  onSubmit,
}: {
  platform?: string;
  onSubmit: () => void;
}) {
  const [link, setLink] = useState("");

  return (
    <div className="space-y-4">
      <div className={`${CARD} p-4`}>
        <p className={`text-[14px] font-bold leading-5 ${FONT_BODY} ${TEXT_PRIMARY}`}>
          📱 How this works
        </p>
        <p className={`mt-1 text-[14px] leading-5 ${FONT_BODY} ${TEXT_PRIMARY}/70`}>
          Post directly to your Instagram or TikTok, then paste the link below
          to confirm.
        </p>
      </div>

      <div>
        <CategoryPill label={platform} />
      </div>

      <LinkField
        label="POST LINK"
        placeholder="https://instagram.com/p/..."
        value={link}
        onChange={setLink}
      />

      <p className={`text-[14px] leading-5 ${FONT_BODY} ${TEXT_PRIMARY}/60`}>
        We&apos;ll track views and engagement from this link automatically.
      </p>

      <div className="pt-4">
        <ActionButton disabled={!link.trim()} onClick={onSubmit}>
          Confirm Posted
        </ActionButton>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Stage-specific submission forms                                           */
/* -------------------------------------------------------------------------- */

function UgcStageOneForm({
  campaign,
  onSubmit,
}: {
  campaign: WorkspaceCampaign;
  onSubmit: () => void;
}) {
  const [fileName, setFileName] = useState<string | null>(null);
  const [caption, setCaption] = useState("");

  return (
    <div className="space-y-5">
      <div>
        <h2 className={`text-[16px] font-bold leading-6 ${FONT_BODY} ${TEXT_PRIMARY}`}>
          Upload your content
        </h2>
        <div className="mt-2">
          <UploadZone
            id="workspace-ugc-upload"
            icon={<Video className="h-7 w-7" aria-hidden="true" />}
            title="Tap to upload video"
            hint="MP4 or MOV, max 60 seconds"
            onFileChange={setFileName}
          />
        </div>
      </div>

      <BriefReminder
        text={
          campaign.reminder ??
          "📋 Reminder: product must be visible, include the required hashtag in your caption."
        }
      />

      <CaptionField
        placeholder="Add any notes for the brand about your submission..."
        value={caption}
        onChange={setCaption}
      />

      <div className="pt-4">
        <ActionButton disabled={!fileName} onClick={onSubmit}>
          Submit for Review
        </ActionButton>
      </div>
    </div>
  );
}

function ClipperSubmissionForm({
  campaign,
  onSubmit,
}: {
  campaign: WorkspaceCampaign;
  onSubmit: () => void;
}) {
  const [fileName, setFileName] = useState<string | null>(null);
  const [caption, setCaption] = useState("");

  return (
    <div className="space-y-5">
      <ClipperRules
        sourceLink={campaign.sourceLink}
        rules={campaign.clipRules}
      />

      <UploadZone
        id="workspace-clip-upload"
        icon={<Scissors className="h-7 w-7" aria-hidden="true" />}
        title="Tap to upload your clip"
        hint="MP4, max 60 seconds"
        onFileChange={setFileName}
      />

      <CaptionField
        placeholder={`Add any notes for ${campaign.brand}...`}
        value={caption}
        onChange={setCaption}
      />

      <div className="pt-4">
        <ActionButton disabled={!fileName} onClick={onSubmit}>
          Submit Clip
        </ActionButton>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Orchestrator                                                              */
/* -------------------------------------------------------------------------- */

export function CampaignWorkspace({
  campaign,
  initialStage,
}: {
  campaign: WorkspaceCampaign;
  initialStage: WorkspaceStage;
}) {
  const [stage, setStage] = useState<WorkspaceStage>(initialStage);

  const goToStage = (next: WorkspaceStage) => {
    setStage(next);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("stage", next);
      window.history.replaceState(null, "", url.toString());
    }
  };

  const backHref = campaignDetailHref(campaign.id);

  return (
    <div className="min-h-screen bg-(--figma-bg-page)">
      {stage === "application" && (
        <>
            <WorkspaceHeader
              tone="pink"
              backHref={backHref}
              title="Application Status"
            />
            <div className="mx-auto mt-6 max-w-2xl">
              <ApplicationStatusPanel
                title={campaign.title}
                brand={campaign.brand}
                reward={campaign.reward}
                duration={campaign.duration}
              />
            </div>
          </>
        )}

        {stage === "stage-1" && (
          <>
            <WorkspaceHeader
              tone="pink"
              backHref={backHref}
              title={campaign.title}
              subtitle={campaign.brand}
              pill="Stage 1 of 2"
            />
            <div className="mx-auto mt-6 max-w-2xl">
              <UgcStageOneForm
                campaign={campaign}
                onSubmit={() => goToStage("approved")}
              />
            </div>
          </>
        )}

        {(stage === "feedback" || stage === "approved") && (
        <>
            <WorkspaceHeader
              tone="peach"
              backHref={backHref}
              title="Submission Status"
              subtitle={campaign.title}
            />
            <div className="mx-auto mt-6 max-w-2xl">
              <StatusPanel
                kind={stage === "approved" ? "approved" : "feedback"}
                brand={campaign.brand}
                feedback={campaign.feedback}
                onContinue={() => goToStage("stage-2")}
                onResubmit={() => goToStage("stage-1")}
              />
            </div>
          </>
        )}

        {stage === "stage-2" && (
          <>
            <WorkspaceHeader
              tone="pink"
              backHref={backHref}
              title={campaign.title}
              subtitle={campaign.brand}
              pill="Stage 2 of 2"
            />
            <div className="mx-auto mt-6 max-w-2xl">
              <LiveLinkForm onSubmit={() => goToStage("performance")} />
            </div>
          </>
        )}

        {stage === "performance" && (
          <>
            <WorkspaceHeader
              tone="pink"
              backHref={backHref}
              title={campaign.title}
              subtitle={campaign.brand}
              pill="🔴 Live"
            />
            <div className="mx-auto mt-6 max-w-2xl">
              <PerformanceCards campaign={campaign} backHref={backHref} />
            </div>
          </>
        )}

        {stage === "clip" && (
          <>
            <WorkspaceHeader
              tone="sky"
              backHref={backHref}
              title={campaign.title}
              subtitle={campaign.brand}
            />
            <div className="mx-auto mt-6 max-w-2xl">
              <ClipperSubmissionForm
                campaign={campaign}
                onSubmit={() => goToStage("performance")}
              />
            </div>
          </>
        )}

        {stage === "direct" && (
          <>
            <WorkspaceHeader
              tone="mint"
              backHref={backHref}
              title={campaign.title}
              subtitle={campaign.brand}
            />
            <div className="mx-auto mt-6 max-w-2xl">
              <DirectPostForm
                platform={campaign.platform}
                onSubmit={() => goToStage("performance")}
              />
            </div>
          </>
        )}
    </div>
  );
}
