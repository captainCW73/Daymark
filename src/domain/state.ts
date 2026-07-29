import type { ClockTime } from "./time";

export type Commitment = {
  id: string;
  text: string;
  completed: boolean;
};

export type InterceptorMode = "focus" | "day" | "always";

export type DaymarkSettings = {
  dayStart: ClockTime;
  dayEnd: ClockTime;
  focusStart: ClockTime;
  focusEnd: ClockTime;
  interceptorEnabled: boolean;
  interceptorMode: InterceptorMode;
  beaconEnabled: boolean;
  workTimerEnabled: boolean;
  notificationsEnabled: boolean;
  pausedUntil: number | null;
  focusPauseStartedAt: number | null;
  focusPauseOffsetMs: number;
  focusPauseDayKey: string | null;
};

export type SiteRule = {
  id: string;
  label: string;
  hostname: string;
  origins: string[];
  enabled: boolean;
  cooldownMinutes: number;
  visitCostMinutes: number;
};

export const defaultSettings: DaymarkSettings = {
  dayStart: "07:00",
  dayEnd: "22:00",
  focusStart: "09:00",
  focusEnd: "17:00",
  interceptorEnabled: true,
  interceptorMode: "focus",
  beaconEnabled: false,
  workTimerEnabled: false,
  notificationsEnabled: true,
  pausedUntil: null,
  focusPauseStartedAt: null,
  focusPauseOffsetMs: 0,
  focusPauseDayKey: null,
};

export const defaultCommitments: Commitment[] = [];

export const demoCommitments: Commitment[] = [
  { id: "ship", text: "Ship onboarding flow", completed: true },
  { id: "walk", text: "30 minute walk", completed: false },
  { id: "call", text: "Call Mom", completed: false },
];

export const defaultSiteRules: SiteRule[] = [
  { id: "youtube", label: "YouTube", hostname: "youtube.com", origins: ["*://*.youtube.com/*"], enabled: false, cooldownMinutes: 20, visitCostMinutes: 30 },
  { id: "reddit", label: "Reddit", hostname: "reddit.com", origins: ["*://*.reddit.com/*"], enabled: false, cooldownMinutes: 20, visitCostMinutes: 30 },
  { id: "instagram", label: "Instagram", hostname: "instagram.com", origins: ["*://*.instagram.com/*"], enabled: false, cooldownMinutes: 20, visitCostMinutes: 30 },
  { id: "x", label: "X", hostname: "x.com", origins: ["*://*.x.com/*"], enabled: false, cooldownMinutes: 20, visitCostMinutes: 30 },
  { id: "tiktok", label: "TikTok", hostname: "tiktok.com", origins: ["*://*.tiktok.com/*"], enabled: false, cooldownMinutes: 20, visitCostMinutes: 30 },
];

export const STORAGE_KEYS = {
  settings: "daymark.settings.v1",
  commitments: "daymark.commitments.v1",
  commitmentDay: "daymark.commitmentDay.v1",
  siteRules: "daymark.siteRules.v1",
  intercepts: "daymark.intercepts.v1",
  notificationKey: "daymark.notificationKey.v1",
  usage: "daymark.usage.v1",
} as const;

export const MESSAGE_TYPES = {
  syncInterceptors: "daymark.syncInterceptors",
  syncBeacon: "daymark.syncBeacon",
} as const;
