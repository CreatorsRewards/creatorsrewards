"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import {
  ArrowRight,
  AtSign,
  Camera,
  Check,
  Info,
  Music,
  Pencil,
  Plus,
  Video,
} from "lucide-react";

import { AccountDropdown } from "./AccountDropdown";
import { ProgressBackButton, StatusBadge } from "./CreatorPrimitives";
export { LogoutConfirmModal } from "./LogoutConfirmModal";

/* Figma design tokens */
const TEXT_PRIMARY = "text-(--figma-text-primary)";
const FONT_BODY = "font-(family-name:--font-body)";
const FONT_DISPLAY = "font-(family-name:--font-display)";
const LABEL = `text-[14px] leading-5 ${FONT_BODY} ${TEXT_PRIMARY}`;
const FIELD = "h-12 w-full rounded-lg border border-black/20 bg-(--figma-bg-page) px-4 text-[16px] leading-6 font-(family-name:--font-body) text-(--figma-text-primary) outline-none placeholder:text-black/50 focus:border-(--figma-pink)";
const PRIMARY_BUTTON = `inline-flex h-11 w-full items-center justify-center rounded-xl border border-transparent bg-(--figma-pink) px-4 text-[16px] leading-5 ${FONT_BODY} font-bold ${TEXT_PRIMARY} no-underline transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40`;

/* -------------------------------------------------------------------------- */
/*  Header & avatar                                                           */
/* -------------------------------------------------------------------------- */

const HEADER_BAND =
  "-mx-6 -mt-6 rounded-none bg-(--figma-brand-icon-bg) px-6 pb-7 pt-8 lg:mx-auto lg:mt-0 lg:max-w-2xl lg:rounded-3xl lg:p-6";

export function ProfileHeader({
  title,
  backHref,
  right,
  children,
}: {
  title: string;
  backHref?: string;
  right?: ReactNode;
  children?: ReactNode;
}) {
  if (right || children) {
    return (
      <header className={HEADER_BAND}>
        <div className="mx-auto max-w-2xl">
          <div className="flex items-start justify-between gap-3">
            <h1
              className={`text-[28px] font-medium leading-9 ${FONT_DISPLAY} ${TEXT_PRIMARY}`}
            >
              {title}
            </h1>
            {right}
          </div>
          {children && <div className="mt-1">{children}</div>}
        </div>
      </header>
    );
  }

  return (
    <header className={HEADER_BAND}>
      <div className="mx-auto max-w-2xl">
        {backHref && <ProgressBackButton href={backHref} label="Back" />}
        <h1
          className={`${backHref ? "mt-4" : ""} text-[22px] font-medium leading-[30px] ${FONT_DISPLAY} ${TEXT_PRIMARY}`}
        >
          {title}
        </h1>
      </div>
    </header>
  );
}

export function AvatarBlock({
  initials,
  name,
  role,
  onEdit,
}: {
  initials: string;
  name: string;
  role: string;
  onEdit?: () => void;
}) {
  return (
    <div className="flex items-center gap-3">
      <span
        className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-(--figma-bg-page) text-[18px] font-medium leading-[26px] ${FONT_BODY} ${TEXT_PRIMARY}`}
      >
        {initials}
      </span>
      <div className="min-w-0 flex-1">
        <p className={`truncate text-[16px] font-bold leading-6 ${FONT_BODY} ${TEXT_PRIMARY}`}>
          {name}
        </p>
        <p className={`truncate text-[14px] leading-5 ${FONT_BODY} ${TEXT_PRIMARY}`}>
          {role}
        </p>
      </div>
      <button
        type="button"
        onClick={onEdit}
        aria-label="Edit profile"
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-(--figma-bg-page) ${TEXT_PRIMARY} transition-opacity hover:opacity-80`}
      >
        <Pencil className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Personal info                                                             */
/* -------------------------------------------------------------------------- */

export interface PersonalInfoValues {
  fullName: string;
  email: string;
  phone: string;
  bio: string;
}

function ProfileField({
  label,
  value,
  onChange,
  readOnly = false,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  readOnly?: boolean;
  type?: string;
}) {
  return (
    <label className="flex flex-col gap-1">
      <span className={LABEL}>{label}</span>
      <input
        type={type}
        value={value}
        readOnly={readOnly}
        onChange={(event) => onChange(event.target.value)}
        className={FIELD}
      />
    </label>
  );
}

export function PersonalInfoForm({
  values,
  onChange,
  readOnly = false,
}: {
  values: PersonalInfoValues;
  onChange: (field: keyof PersonalInfoValues, value: string) => void;
  readOnly?: boolean;
}) {
  return (
    <div>
      <p className={`mb-2 text-[14px] leading-5 ${FONT_BODY} ${TEXT_PRIMARY}/60`}>
        PERSONAL INFO
      </p>
      <div className="space-y-3">
        <ProfileField
          label="Full Name"
          value={values.fullName}
          readOnly={readOnly}
          onChange={(value) => onChange("fullName", value)}
        />
        <ProfileField
          label="EMAIL"
          type="email"
          value={values.email}
          readOnly={readOnly}
          onChange={(value) => onChange("email", value)}
        />
        <ProfileField
          label="PHONE NUMBER"
          type="tel"
          value={values.phone}
          readOnly={readOnly}
          onChange={(value) => onChange("phone", value)}
        />
        <label className="flex flex-col gap-1">
          <span className={LABEL}>BIO</span>
          <textarea
            value={values.bio}
            readOnly={readOnly}
            rows={2}
            onChange={(event) => onChange("bio", event.target.value)}
            className={`${FIELD} h-auto min-h-12 py-2 text-[14px] leading-5`}
          />
        </label>
      </div>
    </div>
  );
}

function ProfileNavRow({ label, href }: { label: string; href: string }) {
  return (
    <Link
      href={href}
      className={`flex h-14 items-center justify-between gap-3 rounded-xl border border-black/10 bg-(--figma-bg-page) px-4 no-underline transition-colors hover:bg-white`}
    >
      <span className={`text-[16px] leading-6 ${FONT_BODY} ${TEXT_PRIMARY}`}>
        {label}
      </span>
      <ArrowRight className={`h-5 w-5 shrink-0 ${TEXT_PRIMARY}`} aria-hidden="true" />
    </Link>
  );
}

export function PersonalInfoScreen() {
  const [editing, setEditing] = useState(true);
  const [values, setValues] = useState<PersonalInfoValues>({
    fullName: "Amara Okafor",
    email: "amara@email.com",
    phone: "+234 800 000 0000",
    bio: "UGC creator specializing in beauty & skincare content.",
  });

  return (
    <div>
      <ProfileHeader
        title="Profile"
        right={<AccountDropdown variant="icon" />}
      >
        <AvatarBlock
          initials="AO"
          name="Amara Okafor"
          role="UGC Creator · Verified ✓"
          onEdit={() => setEditing(true)}
        />
      </ProfileHeader>

      <div className="mx-auto mt-6 max-w-2xl">
        <PersonalInfoForm
          values={values}
          onChange={(field, value) =>
            setValues((prev) => ({ ...prev, [field]: value }))
          }
          readOnly={!editing}
        />

        <nav className="mt-6 flex flex-col gap-2" aria-label="Profile sections">
          <ProfileNavRow
            label="Connected Accounts"
            href="/creator/profile/accounts"
          />
          <ProfileNavRow label="Bank & Wallet" href="/creator/profile/bank" />
          <ProfileNavRow
            label="Verification Status"
            href="/creator/profile/verification"
          />
        </nav>

        <div className="mt-8">
          <button
            type="button"
            disabled={!editing}
            onClick={() => setEditing(false)}
            className={PRIMARY_BUTTON}
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Bank & wallet                                                             */
/* -------------------------------------------------------------------------- */

interface BankWalletValues {
  bankName: string;
  accountNumber: string;
  accountName: string;
  walletAddress: string;
}

const INITIAL_BANK_WALLET: BankWalletValues = {
  bankName: "GTBank",
  accountNumber: "0123456789",
  accountName: "Amara Okafor",
  walletAddress: "TXn9k...4Fq2",
};

export function BankWalletForm() {
  const [values, setValues] = useState<BankWalletValues>(INITIAL_BANK_WALLET);
  const [saved, setSaved] = useState<BankWalletValues>(INITIAL_BANK_WALLET);
  const dirty = (
    Object.keys(INITIAL_BANK_WALLET) as (keyof BankWalletValues)[]
  ).some((key) => values[key] !== saved[key]);

  const setField = (field: keyof BankWalletValues, value: string) =>
    setValues((prev) => ({ ...prev, [field]: value }));

  return (
    <div className="space-y-8">
      <section>
        <p className={`mb-2 text-[14px] leading-5 ${FONT_BODY} ${TEXT_PRIMARY}/60`}>
          BANK DETAILS
        </p>
        <div className="space-y-4">
          <ProfileField
            label="BANK NAME"
            value={values.bankName}
            onChange={(value) => setField("bankName", value)}
          />
          <ProfileField
            label="ACCOUNT NUMBER"
            value={values.accountNumber}
            onChange={(value) => setField("accountNumber", value)}
          />
          <ProfileField
            label="ACCOUNT NAME"
            value={values.accountName}
            onChange={(value) => setField("accountName", value)}
          />
        </div>
        <p
          className={`mt-2 flex items-center gap-1 text-[14px] leading-5 ${FONT_BODY} ${TEXT_PRIMARY}/50`}
        >
          <Info className="h-5 w-5 shrink-0" aria-hidden="true" />
          Must match your verified identity name
        </p>
      </section>

      <section>
        <p className={`mb-2 text-[14px] leading-5 ${FONT_BODY} ${TEXT_PRIMARY}/60`}>
          USDT WALLET
        </p>
        <div className="space-y-4">
          <ProfileField
            label="WALLET ADDRESS"
            value={values.walletAddress}
            onChange={(value) => setField("walletAddress", value)}
          />
          <span
            className={`inline-flex items-center rounded-full border border-black/15 bg-(--figma-bg-page) px-3.5 py-1.5 text-[14px] font-bold leading-5 ${FONT_BODY} ${TEXT_PRIMARY}`}
          >
            TRC-20
          </span>
        </div>
        <p className={`mt-4 text-[14px] leading-5 ${FONT_BODY} text-red-600`}>
          ⚠️ Only send USDT on the TRC-20 network to this address
        </p>
      </section>

      <div>
        <button
          type="button"
          disabled={!dirty}
          onClick={() => setSaved(values)}
          className={PRIMARY_BUTTON}
        >
          Save Changes
        </button>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Connected accounts                                                        */
/* -------------------------------------------------------------------------- */

type PlatformId = "tiktok" | "instagram" | "youtube" | "x";

const PLATFORMS: {
  id: PlatformId;
  name: string;
  handle: string;
  Icon: typeof Music;
}[] = [
  { id: "tiktok", name: "TikTok", handle: "@amara.creates", Icon: Music },
  { id: "instagram", name: "Instagram", handle: "@amaraokafor", Icon: Camera },
  { id: "youtube", name: "YouTube", handle: "@amaraokafor", Icon: Video },
  { id: "x", name: "X (Twitter)", handle: "@amaraokafor", Icon: AtSign },
];

export function ConnectedAccountsList() {
  const [connected, setConnected] = useState<Record<PlatformId, boolean>>({
    tiktok: true,
    instagram: true,
    youtube: false,
    x: false,
  });

  return (
    <ul className="flex flex-col gap-3">
      {PLATFORMS.map(({ id, name, handle, Icon }) => {
        const isConnected = connected[id];
        return (
          <li key={id}>
            <button
              type="button"
              aria-pressed={isConnected}
              onClick={() =>
                setConnected((prev) => ({ ...prev, [id]: !prev[id] }))
              }
              className="flex w-full items-center gap-3 rounded-xl border border-black/10 bg-(--figma-bg-page) p-4 text-left transition-colors hover:bg-white"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-(--figma-brand-icon-bg) text-(--figma-text-primary)">
                <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span
                  className={`block truncate text-[16px] font-bold leading-6 ${FONT_BODY} ${TEXT_PRIMARY}`}
                >
                  {name}
                </span>
                <span
                  className={`block truncate text-[14px] leading-5 ${FONT_BODY} ${TEXT_PRIMARY}/60`}
                >
                  {isConnected ? `Connected as ${handle}` : "Tap to connect"}
                </span>
              </span>
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                  isConnected
                    ? "bg-(--figma-growth-pill)/20 text-(--figma-text-primary)"
                    : `border border-black/15 bg-(--figma-bg-page) ${TEXT_PRIMARY}`
                }`}
              >
                {isConnected ? (
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

/* -------------------------------------------------------------------------- */
/*  Verification status                                                       */
/* -------------------------------------------------------------------------- */

const VERIFICATION_ITEMS = [
  { id: "identity", label: "Identity verification", status: "Pending" },
  { id: "social", label: "Social account linked", status: "Done" },
  { id: "profile", label: "Profile complete", status: "Done" },
] as const;

export function VerificationStatusPanel() {
  const [fileName, setFileName] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-black/10 bg-(--figma-bg-page) p-4">
        <ul className="divide-y divide-black/10">
          {VERIFICATION_ITEMS.map((item) => (
            <li
              key={item.id}
              className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
            >
              <span className={`text-[16px] leading-6 ${FONT_BODY} ${TEXT_PRIMARY}`}>
                {item.label}
              </span>
              <StatusBadge status={item.status} />
            </li>
          ))}
        </ul>
      </div>

      <div className="rounded-xl bg-(--figma-verification-bg) px-4 py-3.5">
        <p className={`text-[14px] leading-5 ${FONT_BODY} ${TEXT_PRIMARY}`}>
          ⚡ Complete ID verification to unlock premium brand campaigns
        </p>
      </div>

      <label className={`${PRIMARY_BUTTON} cursor-pointer`}>
        <input
          type="file"
          accept="image/*,.pdf"
          className="sr-only"
          onChange={(event) =>
            setFileName(event.target.files?.[0]?.name ?? null)
          }
        />
        Upload Government ID
      </label>

      {fileName && (
        <p className={`text-[14px] leading-5 ${FONT_BODY} ${TEXT_PRIMARY}/60`}>
          Selected file: {fileName}
        </p>
      )}
    </div>
  );
}
