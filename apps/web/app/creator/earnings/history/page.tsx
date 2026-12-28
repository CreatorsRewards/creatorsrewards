import {
  EarningsHeader,
  TransactionRow,
  type TransactionItem,
} from "@/app/components/creator/EarningsParts";

/* -------------------------------------------------------------------------- */
/*  Dummy data. TODO: replace with real fetches (transaction history)         */
/* -------------------------------------------------------------------------- */

const TODAY: TransactionItem[] = [
  {
    id: "glowskin-payout",
    title: "GlowSkin campaign payout",
    timestamp: "Today · 2:34 PM",
    amount: "+₦22,750",
    icon: "check",
    tone: "mint",
  },
  {
    id: "bank-withdrawal",
    title: "Withdrawal to bank",
    timestamp: "Today · 11:02 AM",
    amount: "-₦15,000",
    status: "Processing",
    icon: "bank",
    tone: "neutral",
  },
];

const THIS_WEEK: TransactionItem[] = [
  {
    id: "palmpay-payout",
    title: "PalmPay campaign payout",
    timestamp: "Tuesday",
    amount: "+₦45,000",
    icon: "money",
    tone: "mint",
  },
  {
    id: "usdt-withdrawal",
    title: "USDT withdrawal",
    timestamp: "Monday",
    amount: "-$20.00",
    status: "Completed",
    icon: "dollar",
    tone: "neutral",
  },
  {
    id: "techvault-bonus",
    title: "TechVault bonus unlocked",
    timestamp: "Monday",
    amount: "+₦3,500",
    icon: "money",
    tone: "mint",
  },
];

/* -------------------------------------------------------------------------- */

function TransactionGroup({
  label,
  items,
}: {
  label: string;
  items: TransactionItem[];
}) {
  return (
    <section>
      <p className="mb-2 text-[14px] leading-5 font-(family-name:--font-body) text-(--figma-text-primary)/50">
        {label}
      </p>
      <div className="flex flex-col gap-3">
        {items.map((transaction) => (
          <TransactionRow key={transaction.id} transaction={transaction} />
        ))}
      </div>
    </section>
  );
}

export default function TransactionHistoryPage() {
  return (
    <div className="min-h-screen bg-(--figma-bg-page)">
      <div className="mx-auto max-w-2xl">
        <EarningsHeader
          title="Transaction History"
          backHref="/creator/earnings"
          plain
        />

        <div className="mt-6 space-y-8">
          <TransactionGroup label="TODAY" items={TODAY} />
          <TransactionGroup label="THIS WEEK" items={THIS_WEEK} />
        </div>
      </div>
    </div>
  );
}
