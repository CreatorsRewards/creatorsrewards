"use client";

import { useState } from "react";
import {
  AlarmClock,
  Banknote,
  Bell,
  CheckCheck,
  Coins,
  Target,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";

import {
  INITIAL_NOTIFICATIONS,
  type CreatorNotification,
  type NotificationIcon,
} from "@/lib/notifications";
import { EmptyState, ProgressBackButton } from "./CreatorPrimitives";

/* Figma design tokens */
const TEXT_PRIMARY = "text-(--figma-text-primary)";
const FONT_BODY = "font-(family-name:--font-body)";
const FONT_DISPLAY = "font-(family-name:--font-display)";

/* -------------------------------------------------------------------------- */
/*  Notification card                                                         */
/* -------------------------------------------------------------------------- */

const ICON_STYLES: Record<
  NotificationIcon,
  { Icon: LucideIcon; tile: string }
> = {
  reward: {
    Icon: Coins,
    tile: "bg-(--figma-pink)/20 text-(--figma-text-primary)",
  },
  match: {
    Icon: Target,
    tile: "bg-(--figma-growth-pill) text-(--figma-text-primary)",
  },
  accepted: {
    Icon: CheckCheck,
    tile: "bg-(--figma-pink) text-(--figma-bg-page)",
  },
  performance: {
    Icon: TrendingUp,
    tile: "bg-(--figma-verification-bg) text-(--figma-text-primary)",
  },
  withdrawal: {
    Icon: Banknote,
    tile: "bg-(--figma-growth-pill) text-(--figma-text-primary)",
  },
  ending: {
    Icon: AlarmClock,
    tile: "bg-(--figma-growth-pill) text-(--figma-text-primary)",
  },
};

export function NotificationCard({
  notification,
  onMarkRead,
}: {
  notification: CreatorNotification;
  onMarkRead: (id: string) => void;
}) {
  const { Icon, tile } = ICON_STYLES[notification.icon];
  const cardClass = `flex w-full gap-4 rounded-2xl px-5 py-3.5 text-left transition-colors ${
    notification.unread
      ? "border border-red-600 bg-white/5 hover:bg-white/10"
      : "border border-transparent bg-white/5"
  }`;

  const content = (
    <>
      <span
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${tile}`}
      >
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-start justify-between gap-2">
          <span
            className={`text-[18px] font-medium leading-[26px] ${FONT_BODY} ${TEXT_PRIMARY}`}
          >
            {notification.title}
          </span>
          {notification.unread && (
            <>
              <span className="sr-only">Unread</span>
              <span
                className="mt-2 h-2 w-2 shrink-0 rounded-full bg-red-600"
                aria-hidden="true"
              />
            </>
          )}
        </span>
        <span
          className={`mt-1 block text-[14px] leading-5 ${FONT_BODY} ${
            notification.unread
              ? "text-(--figma-text-primary)/50"
              : "text-(--figma-text-primary)/60"
          }`}
        >
          {notification.body}
        </span>
        <span
          className={`mt-3 block text-[14px] leading-5 ${FONT_BODY} text-(--figma-text-primary)/50`}
        >
          {notification.time}
        </span>
      </span>
    </>
  );

  if (notification.unread) {
    return (
      <button
        type="button"
        onClick={() => onMarkRead(notification.id)}
        className={cardClass}
      >
        {content}
      </button>
    );
  }

  return <article className={cardClass}>{content}</article>;
}

/* -------------------------------------------------------------------------- */
/*  Filter chips                                                              */
/* -------------------------------------------------------------------------- */

const FILTERS = [
  { id: "all", label: "All" },
  { id: "unread", label: "Unread" },
  { id: "campaigns", label: "Campaigns" },
  { id: "earnings", label: "Earnings" },
] as const;

export type NotificationFilterId = (typeof FILTERS)[number]["id"];

export function NotificationFilterChips({
  activeFilter,
  onChange,
}: {
  activeFilter: NotificationFilterId;
  onChange: (filter: NotificationFilterId) => void;
}) {
  return (
    <div
      role="tablist"
      aria-label="Filter notifications"
      className="flex gap-2.5 overflow-x-auto pb-1"
    >
      {FILTERS.map(({ id, label }) => {
        const isActive = activeFilter === id;
        return (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(id)}
            className={`inline-flex h-9 shrink-0 items-center justify-center rounded-full px-2.5 text-[16px] font-bold leading-5 ${FONT_BODY} transition-colors ${
              isActive
                ? "bg-(--figma-pink) text-white"
                : `border border-black/10 bg-(--figma-bg-page) ${TEXT_PRIMARY}`
            }`}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Notifications panel                                                       */
/* -------------------------------------------------------------------------- */

export function NotificationsPanel() {
  const [notifications, setNotifications] =
    useState<CreatorNotification[]>(INITIAL_NOTIFICATIONS);
  const [activeFilter, setActiveFilter] =
    useState<NotificationFilterId>("all");

  const unreadCount = notifications.filter(
    (notification) => notification.unread,
  ).length;

  const markRead = (id: string) =>
    setNotifications((prev) =>
      prev.map((notification) =>
        notification.id === id
          ? { ...notification, unread: false }
          : notification,
      ),
    );

  const markAllRead = () =>
    setNotifications((prev) =>
      prev.map((notification) => ({ ...notification, unread: false })),
    );

  const visible = notifications.filter((notification) => {
    if (activeFilter === "unread") return notification.unread;
    if (activeFilter === "campaigns" || activeFilter === "earnings") {
      return notification.category === activeFilter;
    }
    return true;
  });

  return (
    <div className="mx-auto max-w-2xl">
      <div className="flex items-center gap-3">
        <ProgressBackButton href="/creator" label="Back to dashboard" />
        <h1
          className={`text-[22px] font-medium leading-[30px] ${FONT_DISPLAY} ${TEXT_PRIMARY}`}
        >
          Notifications
        </h1>
        <div className="ml-auto flex items-center gap-4">
          {unreadCount > 0 && (
            <span
              className={`flex h-6 min-w-6 items-center justify-center rounded-full bg-(--figma-pink) px-1.5 text-[16px] font-bold leading-6 ${FONT_BODY} ${TEXT_PRIMARY}`}
              aria-label={`${unreadCount} unread notifications`}
            >
              {unreadCount}
            </span>
          )}
          <button
            type="button"
            onClick={markAllRead}
            disabled={unreadCount === 0}
            className={`text-[12px] font-bold leading-5 ${FONT_BODY} text-red-600 transition-opacity hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-40`}
          >
            Mark all as read
          </button>
        </div>
      </div>

      <div className="mt-4">
        <NotificationFilterChips
          activeFilter={activeFilter}
          onChange={setActiveFilter}
        />
      </div>

      {visible.length > 0 ? (
        <div className="mt-6 flex flex-col gap-2">
          {visible.map((notification) => (
            <NotificationCard
              key={notification.id}
              notification={notification}
              onMarkRead={markRead}
            />
          ))}
        </div>
      ) : (
        <div className="mt-6">
          <EmptyState
            icon={<Bell className="h-8 w-8" aria-hidden="true" />}
            title="No notifications"
            body="You're all caught up."
          />
        </div>
      )}
    </div>
  );
}
