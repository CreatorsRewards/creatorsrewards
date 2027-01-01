"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Banknote,
  Check,
  CheckCheck,
  CircleDollarSign,
  Landmark,
  Target,
} from "lucide-react";

import { ConfirmModal } from "./ConfirmModal";
import { ProgressBackButton, StatusBadge } from "./CreatorPrimitives";

/* Figma design tokens */
const TEXT_PRIMARY = "text-(--figma-text-primary)";
const FONT_BODY = "font-(family-name:--font-body)";
const FONT_DISPLAY = "font-(family-name:--font-display)";
const CARD = "rounded-2xl border border-black/10 bg-(--figma-bg-page)";
const PRIMARY_BUTTON = `inline-flex h-11 w-full items-center justify-center rounded-xl border border-transparent bg-(--figma-pink) px-4 text-[16px] leading-5 ${FONT_BODY} font-bold ${TEXT_PRIMARY} no-underline transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40`;
const FIELD_CLASS = "h-12 w-full rounded-lg border border-black/20 bg-(--figma-bg-page) px-4 text-[16px] leading-6 font-(family-name:--font-body) text-(--figma-text-primary) outline-none placeholder:text-black/50 focus:border-(--figma-pink)";

/* -------------------------------------------------------------------------- */
/*  Header                                                                    */
/* -------------------------------------------------------------------------- */

export function EarningsHeader({
  title,
  backHref,
  large = false,
  plain = false,
}: {
  title: string;
  backHref?: string;
  large?: boolean;
  plain?: boolean;
}) {
  if (plain) {
    return (
      <div className="flex items-center gap-3">
        {backHref && <ProgressBackButton href={backHref} label="Back" />}
        <h1
          className={`text-[22px] font-medium leading-[30px] ${FONT_DISPLAY} ${TEXT_PRIMARY}`}
        >
          {title}
        </h1>
      </div>
    );
  }

  return (
    <header className="-mx-6 -mt-6 rounded-none bg-(--figma-growth-pill) px-6 pb-7 pt-8 lg:mx-auto lg:mt-0 lg:max-w-2xl lg:rounded-3xl lg:p-6">
      <div className="mx-auto max-w-2xl">
        {backHref && <ProgressBackButton href={backHref} label="Back" />}
        <h1
          className={`${backHref ? "mt-4" : ""} ${
            large ? "text-[28px] leading-9" : "text-[22px] leading-[30px]"
          } font-medium ${FONT_DISPLAY} ${TEXT_PRIMARY}`}
        >
          {title}
        </h1>
      </div>
    </header>
  );
}

/* -------------------------------------------------------------------------- */
/*  Balances                                                                  */
/* -------------------------------------------------------------------------- */

export function BalanceCard({
  label,
  amount,
  caption,
}: {
  label: string;
  amount: string;
  caption: string;
}) {
  return (
    <section className={`${CARD} p-4`}>
      <p className={`text-[14px] leading-5 ${FONT_BODY} ${TEXT_PRIMARY}/60`}>
        {label}
      </p>
      <p
        className={`mt-1 ${FONT_DISPLAY} text-[22px] font-medium leading-[30px] ${TEXT_PRIMARY}`}
      >
        {amount}
      </p>
      <p className={`mt-2 text-[14px] leading-5 ${FONT_BODY} ${TEXT_PRIMARY}/40`}>
        {caption}
      </p>
    </section>
  );
}

export function QuickStatsRow({
  stats,
}: {
  stats: { label: string; value: string }[];
}) {
  return (
    <dl className="grid grid-cols-3 gap-4">
      {stats.map((stat) => (
        <div key={stat.label}>
          <dt className={`text-[14px] leading-5 ${FONT_BODY} ${TEXT_PRIMARY}/60`}>
            {stat.label}
          </dt>
          <dd
            className={`mt-0.5 text-[16px] font-bold leading-6 ${FONT_BODY} ${TEXT_PRIMARY}`}
          >
            {stat.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/* -------------------------------------------------------------------------- */
/*  Transactions                                                              */
/* -------------------------------------------------------------------------- */

export type TransactionIcon = "check" | "bank" | "money" | "target" | "dollar";
export type TransactionTone = "mint" | "pink" | "sky" | "neutral";

export interface TransactionItem {
  id: string;
  title: string;
  timestamp: string;
  amount?: string;
  status?: string;
  icon: TransactionIcon;
  tone: TransactionTone;
}

const TX_ICONS = {
  check: Check,
  bank: Landmark,
  money: Banknote,
  target: Target,
  dollar: CircleDollarSign,
} as const;

const TX_TONES: Record<TransactionTone, string> = {
  mint: "bg-(--figma-growth-pill)/20",
  pink: "bg-(--figma-pink)/20",
  sky: "bg-(--figma-brand-icon-bg)/40",
  neutral: "bg-(--figma-text-primary)/10",
};

export function TransactionRow({
  transaction,
}: {
  transaction: TransactionItem;
}) {
  const Icon = TX_ICONS[transaction.icon];

  return (
    <div className="flex items-center gap-3 rounded-xl border border-black/10 bg-(--figma-bg-page) p-3">
      <span
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${TX_TONES[transaction.tone]} ${TEXT_PRIMARY}`}
      >
        <Icon className="h-4 w-4" aria-hidden="true" />
      </span>

      <div className="min-w-0 flex-1">
        <p className={`truncate text-[14px] leading-5 ${FONT_BODY} ${TEXT_PRIMARY}`}>
          {transaction.title}
        </p>
        <p className={`text-[14px] leading-5 ${FONT_BODY} ${TEXT_PRIMARY}/50`}>
          {transaction.timestamp}
        </p>
      </div>

      {(transaction.amount || transaction.status) && (
        <div className="flex shrink-0 items-center gap-2">
          {transaction.status && <StatusBadge status={transaction.status} />}
          {transaction.amount && (
            <p
              className={`text-[16px] font-bold leading-6 ${FONT_BODY} ${TEXT_PRIMARY}`}
            >
              {transaction.amount}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Withdrawal form                                                           */
/* -------------------------------------------------------------------------- */

export function WithdrawalForm({
  available,
  amount,
  onAmountChange,
  wallet,
  network,
  feeNote,
  canWithdraw,
  onWithdraw,
}: {
  available: string;
  amount: string;
  onAmountChange: (value: string) => void;
  wallet: string;
  network: string;
  feeNote: string;
  canWithdraw: boolean;
  onWithdraw: () => void;
}) {
  return (
    <div className="space-y-5">
      <section className={`${CARD} p-4`}>
        <p className={`text-[14px] leading-5 ${FONT_BODY} ${TEXT_PRIMARY}/60`}>
          USDT Available
        </p>
        <p
          className={`mt-1 ${FONT_DISPLAY} text-[22px] font-medium leading-[30px] ${TEXT_PRIMARY}`}
        >
          {available}
        </p>
      </section>

      <label className="flex flex-col gap-1">
        <span className={`text-[14px] leading-5 ${FONT_BODY} ${TEXT_PRIMARY}`}>
          AMOUNT (USDT)
        </span>
        <input
          type="number"
          inputMode="decimal"
          min="0"
          step="0.01"
          value={amount}
          onChange={(event) => onAmountChange(event.target.value)}
          placeholder="0.00"
          className={FIELD_CLASS}
        />
      </label>

      <div className="flex items-center justify-between gap-3 rounded-xl border border-black/10 bg-(--figma-bg-page) p-4">
        <div>
          <p className={`text-[14px] leading-5 ${FONT_BODY} ${TEXT_PRIMARY}/60`}>
            Sending to
          </p>
          <p className={`mt-0.5 text-[16px] leading-6 ${FONT_BODY} ${TEXT_PRIMARY}`}>
            {wallet}
          </p>
        </div>
        <span className="rounded-full border border-black/15 bg-(--figma-bg-page) px-2 py-1 text-[10px] font-bold leading-[14px] font-(family-name:--font-body) text-(--figma-text-primary)">
          {network}
        </span>
      </div>

      <p className={`text-[14px] leading-5 ${FONT_BODY} ${TEXT_PRIMARY}/60`}>
        {feeNote}
      </p>

      <div className="pt-4">
        <button
          type="button"
          disabled={!canWithdraw}
          onClick={onWithdraw}
          className={PRIMARY_BUTTON}
        >
          Withdraw
        </button>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Withdrawal confirmation modal                                             */
/* -------------------------------------------------------------------------- */

export function WithdrawalConfirmModal({
  open,
  amount,
  onCancel,
  onConfirm,
}: {
  open: boolean;
  amount: string;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <ConfirmModal
      open={open}
      title="Confirm withdrawal?"
      body={`${amount} USDT will be sent to your saved wallet. This can't be undone once sent.`}
      confirmLabel="Send Withdrawal"
      onCancel={onCancel}
      onConfirm={onConfirm}
    />
  );
}

/* -------------------------------------------------------------------------- */
/*  Withdrawal success                                                        */
/* -------------------------------------------------------------------------- */

export function WithdrawalSuccess({
  amount,
  onDone,
}: {
  amount: string;
  onDone: () => void;
}) {
  return (
    <div className="flex flex-col items-center text-center">
      <span className="flex h-[72px] w-[72px] items-center justify-center rounded-full bg-(--figma-growth-pill) text-(--figma-text-primary)">
        <CheckCheck className="h-8 w-8" aria-hidden="true" />
      </span>
      <h2
        className={`mt-6 text-[22px] font-medium leading-[30px] ${FONT_DISPLAY} ${TEXT_PRIMARY}`}
      >
        Withdrawal Initiated!
      </h2>
      <p
        className={`mt-1 ${FONT_DISPLAY} text-[28px] font-medium leading-9 ${TEXT_PRIMARY}`}
      >
        {amount} USDT
      </p>
      <p
        className={`mt-2 max-w-[294px] text-[16px] leading-6 ${FONT_BODY} ${TEXT_PRIMARY}/60`}
      >
        Arrives in your wallet within 10–30 minutes
      </p>
      <div className="mt-8 w-full">
        <button type="button" onClick={onDone} className={PRIMARY_BUTTON}>
          Done
        </button>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Withdrawal flow (form -> modal -> success)                                */
/* -------------------------------------------------------------------------- */

export function WithdrawalFlow({
  available = "$32.40",
  wallet = "TXn9k...4Fq2",
  network = "TRC-20",
  feeNote = "Network fee: ~$1.00 · Arrives in 10–30 min",
}: {
  available?: string;
  wallet?: string;
  network?: string;
  feeNote?: string;
}) {
  const router = useRouter();
  const [amount, setAmount] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [done, setDone] = useState(false);

  const numericAmount = Number(amount);
  const canWithdraw =
    amount.trim() !== "" && Number.isFinite(numericAmount) && numericAmount > 0;
  const displayAmount = canWithdraw
    ? `$${numericAmount.toFixed(2)}`
    : available;

  if (done) {
    return (
      <>
        <EarningsHeader title="Withdraw Funds" />
        <div className="mx-auto mt-6 max-w-2xl">
          <WithdrawalSuccess
            amount={displayAmount}
            onDone={() => router.push("/creator/earnings")}
          />
        </div>
      </>
    );
  }

  return (
    <>
      <EarningsHeader title="Withdraw Funds" backHref="/creator/earnings" />
      <div className="mx-auto mt-6 max-w-2xl">
        <WithdrawalForm
          available={available}
          amount={amount}
          onAmountChange={setAmount}
          wallet={wallet}
          network={network}
          feeNote={feeNote}
          canWithdraw={canWithdraw}
          onWithdraw={() => setConfirmOpen(true)}
        />
      </div>
      <WithdrawalConfirmModal
        open={confirmOpen}
        amount={displayAmount}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={() => {
          setConfirmOpen(false);
          setDone(true);
        }}
      />
    </>
  );
}
