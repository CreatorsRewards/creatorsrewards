export type WorkspaceStage =
  | "application"
  | "stage-1"
  | "feedback"
  | "approved"
  | "stage-2"
  | "performance"
  | "clip"
  | "direct";

export const WORKSPACE_STAGES: WorkspaceStage[] = [
  "application",
  "stage-1",
  "feedback",
  "approved",
  "stage-2",
  "performance",
  "clip",
  "direct",
];

export function isWorkspaceStage(
  value: string | undefined,
): value is WorkspaceStage {
  return (
    typeof value === "string" &&
    (WORKSPACE_STAGES as string[]).includes(value)
  );
}

export interface WorkspacePerformance {
  views: number;
  targetViews: number;
  daysRemaining: number;
  todayViews: string;
  likes: string;
  comments: string;
  shares: string;
}

export interface WorkspaceCampaign {
  id: string;
  title: string;
  brand: string;
  type: "ugc" | "clipper" | "direct";
  defaultStage: WorkspaceStage;
  reward: string;
  duration: string;
  reminder?: string;
  feedback?: string;
  sourceLink?: string;
  clipRules?: string;
  platform?: string;
  livePostUrl?: string;
  performance?: WorkspacePerformance;
}
