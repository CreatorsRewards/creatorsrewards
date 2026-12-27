export interface OnboardingDraft {
  name?: string;
  email?: string;
  phone?: string;
  role?: "creator" | "brand";
  creatorType?: string;
  niches?: string[];
  platforms?: string[];
  bio?: string;
}

const STORAGE_KEY = "cr:onboarding-draft";

export function readOnboardingDraft(): OnboardingDraft {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    return parsed && typeof parsed === "object"
      ? (parsed as OnboardingDraft)
      : {};
  } catch {
    return {};
  }
}

export function saveOnboardingDraft(
  patch: Partial<OnboardingDraft>,
): OnboardingDraft {
  const next = { ...readOnboardingDraft(), ...patch };
  if (typeof window !== "undefined") {
    try {
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* sessionStorage unavailable — the wizard still works without persistence */
    }
  }
  return next;
}
