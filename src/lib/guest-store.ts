import type { Result } from "@/components/tailor-workspace";

export const GUEST_COOKIE_NAME = "careerflow_guest";
export const MAX_GUEST_AI_RUNS = 2;

const GUEST_MODE_KEY = "careerflow_guest_mode";
const GUEST_RESUMES_KEY = "careerflow_guest_resumes";
const GUEST_APPLICATIONS_KEY = "careerflow_guest_applications";
const GUEST_AI_RUNS_KEY = "careerflow_guest_ai_runs";

export type GuestResume = {
  id: string;
  file_name: string;
  size_bytes: number;
  created_at: string;
  is_current: boolean;
  parse_status: "ready";
  extracted_text: string;
};

export type GuestApplication = {
  id: string;
  title: string;
  company: string;
  description: string | null;
  status: string;
  location: string | null;
  source_url?: string | null;
  follow_up_at?: string | null;
  created_at: string;
  updated_at: string;
  pageTarget?: number;
  result?: Result;
};

export function enableGuestMode(): void {
  if (typeof document === "undefined") return;
  document.cookie = `${GUEST_COOKIE_NAME}=1; path=/; max-age=2592000; SameSite=Lax`;
  try {
    window.localStorage.setItem(GUEST_MODE_KEY, "1");
  } catch {
    // ignore storage errors
  }
}

export function clearGuestMode(): void {
  if (typeof document === "undefined") return;
  document.cookie = `${GUEST_COOKIE_NAME}=; path=/; max-age=0; SameSite=Lax`;
  try {
    window.localStorage.removeItem(GUEST_MODE_KEY);
  } catch {
    // ignore storage errors
  }
}

export function isGuestModeClient(): boolean {
  if (typeof document === "undefined") return false;
  if (document.cookie.split(";").some((c) => c.trim() === `${GUEST_COOKIE_NAME}=1`)) return true;
  try {
    return window.localStorage.getItem(GUEST_MODE_KEY) === "1";
  } catch {
    return false;
  }
}

export function getGuestResumes(): GuestResume[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(GUEST_RESUMES_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveGuestResume(resume: Omit<GuestResume, "id" | "created_at" | "is_current" | "parse_status">): GuestResume {
  const existing = getGuestResumes().map((r) => ({ ...r, is_current: false }));
  const next: GuestResume = {
    ...resume,
    id: `guest-cv-${crypto.randomUUID()}`,
    created_at: new Date().toISOString(),
    is_current: true,
    parse_status: "ready",
  };
  try {
    window.localStorage.setItem(GUEST_RESUMES_KEY, JSON.stringify([next, ...existing]));
  } catch {
    // ignore storage errors
  }
  return next;
}

export function deleteGuestResume(id: string): GuestResume[] {
  const remaining = getGuestResumes().filter((r) => r.id !== id);
  if (remaining.length > 0 && !remaining.some((r) => r.is_current)) {
    remaining[0] = { ...remaining[0], is_current: true };
  }
  try {
    window.localStorage.setItem(GUEST_RESUMES_KEY, JSON.stringify(remaining));
  } catch {
    // ignore storage errors
  }
  return remaining;
}

export function getGuestApplications(): GuestApplication[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(GUEST_APPLICATIONS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function getGuestApplicationById(id: string): GuestApplication | null {
  return getGuestApplications().find((app) => app.id === id) ?? null;
}

export function saveGuestApplication(
  input: Omit<GuestApplication, "id" | "created_at" | "updated_at"> & { id?: string },
): GuestApplication {
  const list = getGuestApplications();
  const now = new Date().toISOString();
  const existingIdx = input.id ? list.findIndex((item) => item.id === input.id) : -1;
  let saved: GuestApplication;
  if (existingIdx >= 0) {
    saved = { ...list[existingIdx], ...input, updated_at: now };
    list[existingIdx] = saved;
  } else {
    saved = {
      ...input,
      id: input.id || `guest-app-${crypto.randomUUID()}`,
      created_at: now,
      updated_at: now,
    };
    list.unshift(saved);
  }
  try {
    window.localStorage.setItem(GUEST_APPLICATIONS_KEY, JSON.stringify(list));
  } catch {
    // ignore storage errors
  }
  return saved;
}

export function deleteGuestApplication(id: string): void {
  const remaining = getGuestApplications().filter((item) => item.id !== id);
  try {
    window.localStorage.setItem(GUEST_APPLICATIONS_KEY, JSON.stringify(remaining));
  } catch {
    // ignore storage errors
  }
}

export function getGuestAiRuns(): number {
  if (typeof window === "undefined") return 0;
  try {
    const raw = Number(window.localStorage.getItem(GUEST_AI_RUNS_KEY) || "0");
    return Number.isFinite(raw) && raw > 0 ? Math.min(MAX_GUEST_AI_RUNS, Math.floor(raw)) : 0;
  } catch {
    return 0;
  }
}

export function setGuestAiRuns(count: number): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      GUEST_AI_RUNS_KEY,
      String(Math.max(0, Math.min(MAX_GUEST_AI_RUNS, Math.floor(count)))),
    );
  } catch {
    // ignore storage errors
  }
}
