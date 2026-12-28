import Link from "next/link";
import { notFound } from "next/navigation";

import {
  B_CARD,
  B_FONT_BODY,
  B_FONT_DISPLAY,
  B_TEXT,
  BrandPageHeading,
  BrandStatusBadge,
} from "@/app/components/brand/BrandParts";
import { brandCampaignById, brandSubmissionList } from "@/lib/brand-data";

export default async function BrandCampaignDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const campaign = brandCampaignById(id);

  if (!campaign) notFound();

  const submissions =
    campaign.id === "glowskin-ugc" ? brandSubmissionList() : [];
  const pct = Math.min(100, Math.max(0, campaign.progressPct));

  return (
    <div className="mx-auto max-w-2xl">
      <BrandPageHeading
        title={campaign.title}
        backHref="/brand/campaigns"
      />

      <div className="mt-4 flex items-center gap-3">
        <BrandStatusBadge status={campaign.status} />
        <span className={`text-[12px] leading-4 ${B_FONT_BODY} text-white/50`}>
          {campaign.creators} creators · {campaign.submissions} submissions
        </span>
      </div>

      <section className={`mt-4 ${B_CARD} p-4`}>
        <p className={`text-[11px] leading-4 ${B_FONT_BODY} text-white/50`}>
          Budget
        </p>
        <p
          className={`mt-1 text-[22px] font-medium leading-[30px] ${B_FONT_DISPLAY} ${B_TEXT}`}
        >
          ₦{campaign.spent.toLocaleString("en-NG")} / ₦
          {campaign.budget.toLocaleString("en-NG")}
        </p>
        <div
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`${campaign.title} budget progress`}
          className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10"
        >
          <div
            className="h-full rounded-full bg-[#fb7185]"
            style={{ width: `${pct}%` }}
          />
        </div>
        <div
          className={`mt-2 flex items-center justify-between text-[11px] leading-4 ${B_FONT_BODY} text-white/50`}
        >
          <span>{pct}% of budget spent</span>
          {campaign.reach && <span>Reach: {campaign.reach}</span>}
        </div>
      </section>

      <section className="mt-6">
        <h2
          className={`text-[16px] font-bold leading-6 ${B_FONT_BODY} ${B_TEXT}`}
        >
          Content reviews
        </h2>

        {submissions.length > 0 ? (
          <div className="mt-3 flex flex-col gap-3">
            {submissions.map((submission) => (
              <article key={submission.id} className={`${B_CARD} p-4`}>
                <div className="flex items-center gap-3">
                  <span
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#fb7185] text-[20px] font-bold leading-6 ${B_FONT_BODY} text-white`}
                  >
                    {submission.initial}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p
                      className={`truncate text-[16px] font-bold leading-6 ${B_FONT_BODY} ${B_TEXT}`}
                    >
                      {submission.creator}
                    </p>
                    <p
                      className={`truncate text-[11px] leading-4 ${B_FONT_BODY} text-white/50`}
                    >
                      {submission.platform} - {submission.submitted}
                    </p>
                  </div>
                  <Link
                    href={`/brand/submissions/${submission.id}`}
                    className={`inline-flex h-9 shrink-0 items-center justify-center rounded-xl bg-[#fb7185] px-4 text-[13px] font-bold leading-5 ${B_FONT_BODY} text-white no-underline transition-opacity hover:opacity-90`}
                  >
                    Review
                  </Link>
                </div>
                <div
                  className={`mt-3 flex gap-4 text-[11px] leading-4 ${B_FONT_BODY} text-white/60`}
                >
                  <span>Views {submission.views}</span>
                  <span>Engagement {submission.engagement}</span>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p className={`mt-3 text-[14px] leading-5 ${B_FONT_BODY} text-white/50`}>
            No submissions to review yet.
          </p>
        )}
      </section>
    </div>
  );
}
