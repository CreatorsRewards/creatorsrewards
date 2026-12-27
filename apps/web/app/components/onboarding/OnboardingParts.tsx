"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { Eye, EyeOff, Loader2 } from "lucide-react";

import { ProgressBackButton } from "@/app/components/creator/CreatorPrimitives";

/* Figma design tokens (Creator onboarding + auth frames) */
export const TEXT_PRIMARY = "text-(--figma-text-primary)";
export const FONT_BODY = "font-(family-name:--font-body)";
export const FONT_DISPLAY = "font-(family-name:--font-display)";
export const LABEL = `text-[14px] leading-5 ${FONT_BODY} ${TEXT_PRIMARY}`;
export const FIELD =
  "h-12 w-full rounded-lg border border-black/20 bg-(--figma-bg-page) px-4 text-[16px] leading-6 font-(family-name:--font-body) text-(--figma-text-primary) outline-none transition-colors placeholder:text-black/50 focus:border-(--figma-pink)";
const FIELD_ERROR = "border-red-500 focus:border-red-500";

const PRIMARY_BUTTON = `inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-transparent bg-(--figma-pink) px-4 text-[16px] leading-5 ${FONT_BODY} font-bold ${TEXT_PRIMARY} no-underline transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40`;
const SECONDARY_BUTTON = `inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-(--figma-text-primary) bg-(--figma-bg-page) px-4 text-[16px] leading-5 ${FONT_BODY} font-bold ${TEXT_PRIMARY} no-underline transition-colors hover:bg-white`;
const SKIP_BUTTON = `inline-flex h-11 w-full items-center justify-center rounded-xl px-4 text-[14px] leading-5 ${FONT_BODY} ${TEXT_PRIMARY}/50 no-underline transition-opacity hover:opacity-80`;

/* -------------------------------------------------------------------------- */
/*  Page shell / back / progress                                              */
/* -------------------------------------------------------------------------- */

export function AuthShell({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`min-h-screen bg-(--figma-growth-pill) ${className}`}>
      <div className="mx-auto flex min-h-screen w-full max-w-[390px] flex-col px-6 pb-10 pt-8">
        {children}
      </div>
    </div>
  );
}

export function OnboardingBack({
  href,
  onClick,
  label = "Go back",
}: {
  href?: string;
  onClick?: () => void;
  label?: string;
}) {
  return (
    <ProgressBackButton
      href={href}
      onClick={onClick}
      label={label}
      className="border border-black/10"
    />
  );
}

export function ProgressSegments({
  step,
  total = 6,
}: {
  step: number;
  total?: number;
}) {
  return (
    <div className="flex gap-1" aria-hidden="true">
      {Array.from({ length: total }, (_, index) => (
        <span
          key={index}
          className={`h-1 flex-1 rounded-full ${
            index < step ? "bg-(--figma-pink)" : "bg-black/10"
          }`}
        />
      ))}
    </div>
  );
}

export function StepHeader({
  step,
  total = 6,
  title,
  backHref,
  backOnClick,
}: {
  step: number;
  total?: number;
  title: string;
  backHref?: string;
  backOnClick?: () => void;
}) {
  return (
    <div>
      <div className="flex items-start justify-between gap-3">
        <OnboardingBack href={backHref} onClick={backOnClick} />
        <span
          className={`pt-0.5 text-[14px] leading-5 ${FONT_BODY} ${TEXT_PRIMARY}/50`}
        >
          {step}/{total}
        </span>
      </div>
      <div className="mt-2.5">
        <ProgressSegments step={step} total={total} />
      </div>
      <h1
        className={`mt-4 text-[28px] font-medium leading-9 ${FONT_DISPLAY} ${TEXT_PRIMARY}`}
      >
        {title}
      </h1>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Fields                                                                    */
/* -------------------------------------------------------------------------- */

export function FormField({
  id,
  label,
  type = "text",
  value,
  onChange,
  placeholder,
  autoComplete,
  inputMode,
  error,
}: {
  id: string;
  label: string;
  type?: "text" | "email" | "tel";
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  autoComplete?: string;
  inputMode?: "text" | "email" | "tel";
  error?: string | null;
}) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className={LABEL}>
        {label}
      </label>
      <input
        id={id}
        name={id}
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete}
        inputMode={inputMode}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`${FIELD} ${error ? FIELD_ERROR : ""}`}
      />
      {error && (
        <p id={`${id}-error`} className="text-[12px] leading-4 text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

export function PasswordField({
  id,
  label,
  value,
  onChange,
  placeholder,
  autoComplete = "current-password",
  error,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  autoComplete?: string;
  error?: string | null;
}) {
  const [show, setShow] = useState(false);

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className={LABEL}>
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          name={id}
          type={show ? "text" : "password"}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`${FIELD} pr-12 ${error ? FIELD_ERROR : ""}`}
        />
        <button
          type="button"
          onClick={() => setShow((prev) => !prev)}
          aria-label={show ? "Hide password" : "Show password"}
          className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-black/50 hover:text-black/80"
        >
          {show ? (
            <EyeOff size={18} aria-hidden="true" />
          ) : (
            <Eye size={18} aria-hidden="true" />
          )}
        </button>
      </div>
      {error && (
        <p id={`${id}-error`} className="text-[12px] leading-4 text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Buttons                                                                   */
/* -------------------------------------------------------------------------- */

export function PrimaryButton({
  children,
  onClick,
  disabled = false,
  loading = false,
  type = "button",
  href,
}: {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  loading?: boolean;
  type?: "button" | "submit";
  href?: string;
}) {
  const content = (
    <>
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      {children}
    </>
  );

  if (href) {
    return (
      <Link href={href} className={PRIMARY_BUTTON}>
        {content}
      </Link>
    );
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={PRIMARY_BUTTON}
    >
      {content}
    </button>
  );
}

export function SecondaryButton({
  children,
  href,
  onClick,
}: {
  children: ReactNode;
  href?: string;
  onClick?: () => void;
}) {
  if (href) {
    return (
      <Link href={href} className={SECONDARY_BUTTON}>
        {children}
      </Link>
    );
  }

  return (
    <button type="button" onClick={onClick} className={SECONDARY_BUTTON}>
      {children}
    </button>
  );
}

export function SkipButton({
  children = "Skip for now",
  onClick,
}: {
  children?: ReactNode;
  onClick: () => void;
}) {
  return (
    <button type="button" onClick={onClick} className={SKIP_BUTTON}>
      {children}
    </button>
  );
}

/* -------------------------------------------------------------------------- */
/*  Upload box                                                                */
/* -------------------------------------------------------------------------- */

export function UploadBox({
  id,
  icon,
  label,
  hint,
  accept = "image/*,.pdf",
  onFileChange,
}: {
  id: string;
  icon: ReactNode;
  label: string;
  hint?: string;
  accept?: string;
  onFileChange?: (fileName: string | null) => void;
}) {
  const [fileName, setFileName] = useState<string | null>(null);

  return (
    <label
      htmlFor={id}
      className="flex min-h-[120px] cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-black/20 bg-(--figma-bg-page) px-6 py-5 text-center transition-colors hover:border-black/40 focus-within:border-(--figma-pink)"
    >
      <input
        id={id}
        type="file"
        accept={accept}
        className="sr-only"
        onChange={(event) => {
          const name = event.target.files?.[0]?.name ?? null;
          setFileName(name);
          onFileChange?.(name);
        }}
      />
      <span className={TEXT_PRIMARY}>{icon}</span>
      <span
        className={`text-[14px] leading-5 ${FONT_BODY} ${
          fileName ? TEXT_PRIMARY : `${TEXT_PRIMARY}/50`
        }`}
      >
        {fileName ?? label}
      </span>
      {hint && !fileName && (
        <span className={`text-[12px] leading-4 ${FONT_BODY} ${TEXT_PRIMARY}/40`}>
          {hint}
        </span>
      )}
    </label>
  );
}
