export type NotificationCategory = "campaigns" | "earnings";

export type NotificationIcon =
  | "reward"
  | "match"
  | "accepted"
  | "performance"
  | "withdrawal"
  | "ending";

export interface CreatorNotification {
  id: string;
  category: NotificationCategory;
  icon: NotificationIcon;
  title: string;
  body: string;
  time: string;
  unread: boolean;
}

/* Dummy data. TODO: replace with real fetches (creator notifications). */
export const INITIAL_NOTIFICATIONS: CreatorNotification[] = [
  {
    id: "reward-unlocked",
    category: "earnings",
    icon: "reward",
    title: "Reward Unlocked!",
    body: "You've unlocked ₦22,750 from GlowSkin UGC Campaign. Keep going!",
    time: "2h ago",
    unread: true,
  },
  {
    id: "campaign-match",
    category: "campaigns",
    icon: "match",
    title: "New campaign Match",
    body: "PalmPay Finance Campaign matches 91% of your profile. ₦45,000 reward available.",
    time: "5h ago",
    unread: true,
  },
  {
    id: "application-accepted",
    category: "campaigns",
    icon: "accepted",
    title: "Application Accepted",
    body: "GlowSkin Africa accepted your application. You can start creating!",
    time: "Yesterday",
    unread: true,
  },
  {
    id: "performance-milestone",
    category: "campaigns",
    icon: "performance",
    title: "Performance Milestone",
    body: "You've reached 70% of your GlowSkin campaign target. 35,800 views to go!",
    time: "Yesterday",
    unread: false,
  },
  {
    id: "withdrawal-completed",
    category: "earnings",
    icon: "withdrawal",
    title: "Withdrawal Completed",
    body: "₦20,000 has been sent to your GTBank account ****2341.",
    time: "3 days ago",
    unread: false,
  },
  {
    id: "campaign-ending",
    category: "campaigns",
    icon: "ending",
    title: "Campaign Ending Soon",
    body: "GlowSkin UGC Campaign ends in 3 days. Submit your content before the deadline!",
    time: "3 days ago",
    unread: false,
  },
];
