import Link from "next/link";
import { ChevronRight, User } from "lucide-react";

import { BrandLogoutButton } from "@/app/components/brand/BrandScreens";
import {
  B_CARD,
  B_FONT_BODY,
  B_FONT_DISPLAY,
  B_TEXT,
  BrandPageHeading,
} from "@/app/components/brand/BrandParts";

const ACCOUNT_ITEMS: { label: string; href?: string }[] = [
  { label: "Brand Information" },
  { label: "Verification Status", href: "/brand/onboarding" },
  { label: "Payments & Billings" },
  { label: "Notification Preference", href: "/brand/notifications" },
  { label: "Security" },
  { label: "Team members" },
  { label: "Help & Support", href: "/support" },
  { label: "Report a problem", href: "/support" },
];

const PROFILE_STATS = [
  { value: "6", label: "Campaigns" },
  { value: "48", label: "Creators" },
  { value: "2.4M", label: "Total Reach" },
];

export default function BrandProfilePage() {
  return (
    <div className="mx-auto max-w-2xl">
      <BrandPageHeading
        title="Profile"
        icon={<User className="h-4 w-4" aria-hidden="true" />}
      />

      <section className="mt-5">
        <h2
          className={`text-[20px] font-medium leading-7 ${B_FONT_DISPLAY} text-[#fafaf9]/80`}
        >
          Accounts
        </h2>
        <ul className="mt-2 rounded-2xl border border-white/10 bg-white/[0.03]">
          {ACCOUNT_ITEMS.map((item) => (
            <li
              key={item.label}
              className="border-b border-white/[0.08] last:border-b-0"
            >
              {item.href ? (
                <Link
                  href={item.href}
                  className={`flex items-center justify-between gap-3 px-4 py-3 text-[16px] leading-6 ${B_FONT_BODY} ${B_TEXT} no-underline transition-colors hover:bg-white/5`}
                >
                  {item.label}
                  <ChevronRight
                    className="h-4 w-4 shrink-0 text-white/40"
                    aria-hidden="true"
                  />
                </Link>
              ) : (
                <div
                  className={`flex items-center justify-between gap-3 px-4 py-3 text-[16px] leading-6 ${B_FONT_BODY} text-white/80`}
                >
                  {item.label}
                  <ChevronRight
                    className="h-4 w-4 shrink-0 text-white/30"
                    aria-hidden="true"
                  />
                </div>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section className={`mt-3 grid grid-cols-3 gap-3 ${B_CARD} p-4 text-center`}>
        {PROFILE_STATS.map((stat) => (
          <div key={stat.label}>
            <p className={`text-[13px] font-bold leading-5 ${B_FONT_BODY} ${B_TEXT}`}>
              {stat.value}
            </p>
            <p className={`text-[12px] leading-4 ${B_FONT_BODY} text-white/50`}>
              {stat.label}
            </p>
          </div>
        ))}
      </section>

      <section className={`mt-3 ${B_CARD} p-4`}>
        <div className="flex items-center gap-3">
          <span
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white/10 text-[22px] font-bold leading-7 ${B_FONT_BODY} text-white`}
          >
            A
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <p
                className={`truncate text-[18px] font-bold leading-6 ${B_FONT_BODY} ${B_TEXT}`}
              >
                GlowSkin Africa
              </p>
              <span className="inline-flex shrink-0 items-center rounded-full bg-[#d1fae5]/15 px-2 py-0.5 text-[11px] font-bold text-[#d1fae5]">
                Verified
              </span>
            </div>
            <p
              className={`truncate text-[11px] leading-4 ${B_FONT_BODY} text-white/50`}
            >
              Beauty &amp; Skincare - Lagos, Nigeria
            </p>
          </div>
        </div>
        <p className={`mt-3 text-[12px] leading-5 ${B_FONT_BODY} text-white/60`}>
          Africa&apos;s leading skincare brand for Gen Z and Millennial women.
          Creating confident skin routines since 2019.
        </p>
      </section>

      <div className="mt-4">
        <BrandLogoutButton />
      </div>
    </div>
  );
}
