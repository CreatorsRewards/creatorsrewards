"use client";

import { ConfirmModal } from "./ConfirmModal";

/**
 * Log out confirmation modal matching Figma
 * Modal instance — Logout Confirmation (2428:4184).
 */
export function LogoutConfirmModal({
  open,
  onCancel,
  onConfirm,
}: {
  open: boolean;
  onCancel: () => void;
  onConfirm?: () => void;
}) {
  return (
    <ConfirmModal
      open={open}
      title="Log out?"
      body="You'll need to log back in to access your account."
      confirmLabel="Log Out"
      onCancel={onCancel}
      onConfirm={
        onConfirm ??
        (() => {
          window.location.assign("/api/auth/logout");
        })
      }
    />
  );
}
