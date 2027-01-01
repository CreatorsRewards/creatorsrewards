"use client";

import { useEffect, type ReactNode } from "react";

/**
 * Confirm / Destructive modal shell matching Figma Modal/Confirm (2049:172)
 * and Modal/Destructive (2049:197).
 */
export function ConfirmModal({
  open,
  title,
  body,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  destructive = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  body: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onCancel();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, onCancel]);

  if (!open) return null;

  const confirmClass = destructive
    ? "border border-red-600 bg-red-600/15 text-red-600 hover:opacity-90"
    : "border border-transparent bg-(--figma-pink) text-(--figma-text-primary) hover:opacity-90";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Close dialog"
        tabIndex={-1}
        onClick={onCancel}
        className="absolute inset-0 border-0 bg-(--figma-text-primary)/40"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-modal-title"
        className="relative w-full max-w-[342px] rounded-2xl bg-(--figma-bg-page) p-6 shadow-xl"
      >
        <h2
          id="confirm-modal-title"
          className="font-(family-name:--font-display) text-[22px] font-medium leading-[30px] text-(--figma-text-primary)"
        >
          {title}
        </h2>
        <div className="mt-2 text-[16px] leading-6 font-(family-name:--font-body) text-(--figma-text-primary)/70">
          {body}
        </div>
        <div className="mt-6 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center justify-center rounded-xl px-4 py-3 text-[16px] font-(family-name:--font-body) font-bold text-(--figma-text-primary) transition-opacity hover:opacity-70"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`inline-flex items-center justify-center rounded-xl px-4 py-3 text-[16px] font-(family-name:--font-body) font-bold transition-opacity ${confirmClass}`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
