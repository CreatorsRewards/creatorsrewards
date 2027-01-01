import Link from "next/link";

import {
  BalanceCard,
  EarningsHeader,
  QuickStatsRow,
  TransactionRow,
  type TransactionItem,
} from "@/app/components/creator/EarningsParts";

/* -------------------------------------------------------------------------- */
/*  Dummy data. TODO: replace with real fetches (balances, activity, payouts) */
/* -------------------------------------------------------------------------- */

const QUICK_STATS = [
  { label: "Total Earned", value: "₦128,450" },
  { label: "This Month", value: "₦24,500" },
  { label: "Pending", value: "₦6,200" },
];

const RECENT_ACTIVITY: TransactionItem[] = [
  {
    id: "content-approved",
    title: "GlowSkin campaign content approved",
    timestamp: "2h ago",
    icon: "check",
    tone: "mint",
  },
  {
    id: "reward-unlocked",
    title: "₦22,750 reward unlocked from GlowSkin",
    timestamp: "Yesterday",
    icon: "money",
    tone: "pink",
  },
  {
    id: "campaign-matched",
    title: "New campaign matched your profile (91%)",
    timestamp: "2 days ago",
    icon: "target",
    tone: "sky",
  },
];

/* -------------------------------------------------------------------------- */

export default function EarningsPage() {
  return (
    <div className="min-h-screen bg-(--figma-bg-page)">
      <EarningsHeader title="Earnings" large />

      <div className="mx-auto mt-6 max-w-2xl">
        <div className="grid grid-cols-2 gap-4">
          <BalanceCard
            label="Naira Balance"
            amount="₦103,450"
            caption="via Paystack"
          />
          <BalanceCard
            label="USDT Balance"
            amount="$32.40"
            caption="≈ ₦25,000"
          />
        </div>

        <div className="mt-6">
          <QuickStatsRow stats={QUICK_STATS} />
        </div>

        <section className="mt-8">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="text-[16px] font-bold leading-6 font-(family-name:--font-body) text-(--figma-text-primary)">
              Recent Activity
            </h2>
            <Link
              href="/creator/earnings/history"
              className="text-[14px] leading-5 font-(family-name:--font-body) text-(--figma-pink) no-underline transition-opacity hover:opacity-80"
            >
              See all →
            </Link>
          </div>

          <div className="flex flex-col gap-4">
            {RECENT_ACTIVITY.map((transaction) => (
              <TransactionRow key={transaction.id} transaction={transaction} />
            ))}
          </div>
        </section>

        <div className="mt-8">
          <Link
            href="/creator/earnings/withdraw"
            className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-(--figma-pink) px-4 text-[16px] leading-5 font-(family-name:--font-body) font-bold text-(--figma-text-primary) no-underline transition-opacity hover:opacity-90"
          >
            Withdraw Funds
          </Link>
        </div>
      </div>
    </div>
  );
}
