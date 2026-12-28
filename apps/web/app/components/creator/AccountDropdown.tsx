"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown, SquareUserRound, User } from "lucide-react";

import { LogoutConfirmModal } from "./LogoutConfirmModal";

const ROW_CLASS =
  "block w-full rounded-xl px-4 py-3 text-left text-[16px] leading-6 font-(family-name:--font-body) text-(--figma-text-primary) no-underline transition-colors hover:bg-black/5";

export function AccountDropdown({
  name = "Amara Okafor",
  role = "Creator",
  variant = "sidebar",
}: {
  name?: string;
  role?: string;
  /** `sidebar` renders the full account row; `icon` renders the 36px profile-header button. */
  variant?: "sidebar" | "icon";
}) {
  const [open, setOpen] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const isIcon = variant === "icon";

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className={isIcon ? "relative" : "relative mt-auto"}>
      {isIcon ? (
        <button
          ref={triggerRef}
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-haspopup="menu"
          aria-label="Account menu"
          className="flex h-9 w-9 items-center justify-center rounded-full bg-(--figma-bg-page) text-(--figma-text-primary) transition-opacity hover:opacity-80"
        >
          <SquareUserRound className="h-5 w-5" aria-hidden="true" />
        </button>
      ) : (
        <button
          ref={triggerRef}
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-haspopup="menu"
          className="flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left transition-colors hover:bg-stone-100"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-(--figma-pink) text-(--figma-text-primary)">
            <User className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-bold text-stone-900">
              {name}
            </span>
            <span className="block truncate text-xs text-stone-500">{role}</span>
          </span>
          <ChevronDown
            className={`h-4 w-4 shrink-0 text-stone-500 transition-transform ${
              open ? "rotate-180" : ""
            }`}
            aria-hidden="true"
          />
        </button>
      )}

      {open && (
        <div
          role="menu"
          aria-label="Account menu"
          className={`absolute z-40 w-52 rounded-xl bg-(--figma-bg-page) p-2 shadow-xl ring-1 ring-black/10 ${
            isIcon ? "right-0 top-full mt-2" : "bottom-full left-0 mb-2"
          }`}
        >
          <Link
            href="/creator/profile"
            role="menuitem"
            onClick={() => setOpen(false)}
            className={ROW_CLASS}
          >
            Profile / Account Settings
          </Link>
          <div className="my-1 h-px bg-black/10" />
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              setLogoutOpen(true);
            }}
            className={ROW_CLASS}
          >
            Log Out
          </button>
          <Link
            href="/support"
            role="menuitem"
            onClick={() => setOpen(false)}
            className={ROW_CLASS}
          >
            Help / Support
          </Link>
          <Link
            href="/terms"
            role="menuitem"
            onClick={() => setOpen(false)}
            className={ROW_CLASS}
          >
            Legal (Terms, Privacy)
          </Link>
        </div>
      )}

      <LogoutConfirmModal
        open={logoutOpen}
        onCancel={() => setLogoutOpen(false)}
        onConfirm={() => {
          setLogoutOpen(false);
          window.location.assign("/api/auth/logout");
        }}
      />
    </div>
  );
}
