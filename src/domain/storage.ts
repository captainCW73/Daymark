import {
  defaultCommitments,
  defaultSettings,
  defaultSiteRules,
  STORAGE_KEYS,
  type Commitment,
  type DaymarkSettings,
  type SiteRule,
} from "./state";
import { getDayKey } from "./time";

export type StoredState = {
  settings: DaymarkSettings;
  commitments: Commitment[];
  siteRules: SiteRule[];
};

function hasExtensionStorage(): boolean {
  return typeof chrome !== "undefined" && Boolean(chrome.storage?.local);
}

function mergeSettings(value: unknown): DaymarkSettings {
  const stored = value && typeof value === "object" ? value as Partial<Record<keyof DaymarkSettings, unknown>> : {};
  const clock = (key: "dayStart" | "dayEnd" | "focusStart" | "focusEnd") => {
    const candidate = stored[key];
    if (typeof candidate !== "string") return defaultSettings[key];
    try { getDayKey(new Date(), candidate as DaymarkSettings[typeof key]); return candidate as DaymarkSettings[typeof key]; }
    catch { return defaultSettings[key]; }
  };
  const boolean = (key: "interceptorEnabled" | "beaconEnabled" | "workTimerEnabled" | "notificationsEnabled") => typeof stored[key] === "boolean" ? stored[key] : defaultSettings[key];
  const nullableNumber = (key: "pausedUntil" | "focusPauseStartedAt") => stored[key] === null || typeof stored[key] === "number" && Number.isFinite(stored[key]) ? stored[key] as number | null : defaultSettings[key];
  return {
    dayStart: clock("dayStart"), dayEnd: clock("dayEnd"), focusStart: clock("focusStart"), focusEnd: clock("focusEnd"),
    interceptorEnabled: boolean("interceptorEnabled"), beaconEnabled: boolean("beaconEnabled"), workTimerEnabled: boolean("workTimerEnabled"), notificationsEnabled: boolean("notificationsEnabled"),
    interceptorMode: stored.interceptorMode === "focus" || stored.interceptorMode === "day" || stored.interceptorMode === "always" ? stored.interceptorMode : defaultSettings.interceptorMode,
    pausedUntil: nullableNumber("pausedUntil"), focusPauseStartedAt: nullableNumber("focusPauseStartedAt"),
    focusPauseOffsetMs: typeof stored.focusPauseOffsetMs === "number" && Number.isFinite(stored.focusPauseOffsetMs) && stored.focusPauseOffsetMs >= 0 ? stored.focusPauseOffsetMs : defaultSettings.focusPauseOffsetMs,
    focusPauseDayKey: stored.focusPauseDayKey === null || typeof stored.focusPauseDayKey === "string" ? stored.focusPauseDayKey : defaultSettings.focusPauseDayKey,
  };
}

function readLocalJson(key: string): unknown {
  try { return JSON.parse(localStorage.getItem(key) ?? "null"); }
  catch { return null; }
}

function mergeRules(value: unknown): SiteRule[] {
  const stored = Array.isArray(value) ? value : [];
  return defaultSiteRules.map((fallback) => {
    const match = stored.find((rule) => rule && typeof rule === "object" && "id" in rule && rule.id === fallback.id) as Partial<Record<keyof SiteRule, unknown>> | undefined;
    if (!match) return fallback;
    return {
      ...fallback,
      enabled: typeof match.enabled === "boolean" ? match.enabled : fallback.enabled,
      cooldownMinutes: typeof match.cooldownMinutes === "number" && Number.isFinite(match.cooldownMinutes) && match.cooldownMinutes >= 0 ? match.cooldownMinutes : fallback.cooldownMinutes,
      visitCostMinutes: typeof match.visitCostMinutes === "number" && Number.isFinite(match.visitCostMinutes) && match.visitCostMinutes >= 0 ? match.visitCostMinutes : fallback.visitCostMinutes,
      origins: Array.isArray(match.origins) && match.origins.every((origin) => typeof origin === "string") ? match.origins : fallback.origins,
      label: typeof match.label === "string" && match.label.trim() ? match.label.slice(0, 40) : fallback.label,
      hostname: typeof match.hostname === "string" && match.hostname.trim() ? match.hostname : fallback.hostname,
    };
  });
}

function cleanCommitments(value: unknown): Commitment[] {
  if (!Array.isArray(value)) return defaultCommitments;
  return value
    .filter((item): item is Commitment => Boolean(item && typeof item.id === "string" && typeof item.text === "string"))
    .map((item) => ({ ...item, text: item.text.trim().slice(0, 80), completed: Boolean(item.completed) }));
}

export async function loadState(): Promise<StoredState> {
  if (hasExtensionStorage()) {
    const values = await chrome.storage.local.get([
      STORAGE_KEYS.settings,
      STORAGE_KEYS.commitments,
      STORAGE_KEYS.commitmentDay,
      STORAGE_KEYS.siteRules,
    ]);
    const settings = mergeSettings(values[STORAGE_KEYS.settings]);
    let commitments = cleanCommitments(values[STORAGE_KEYS.commitments]);
    const dayKey = getDayKey(new Date(), settings.dayStart);
    if (values[STORAGE_KEYS.commitmentDay] !== dayKey) {
      commitments = commitments.map((item) => ({ ...item, completed: false }));
    }
    return { settings, commitments, siteRules: mergeRules(values[STORAGE_KEYS.siteRules]) };
  }

  const settings = mergeSettings(readLocalJson(STORAGE_KEYS.settings));
  let commitments = cleanCommitments(readLocalJson(STORAGE_KEYS.commitments));
  const siteRules = mergeRules(readLocalJson(STORAGE_KEYS.siteRules));
  const dayKey = getDayKey(new Date(), settings.dayStart);
  if (localStorage.getItem(STORAGE_KEYS.commitmentDay) !== dayKey) {
    commitments = commitments.map((item) => ({ ...item, completed: false }));
  }
  return { settings, commitments, siteRules };
}

export async function saveCommitments(commitments: Commitment[], dayStart: DaymarkSettings["dayStart"]): Promise<void> {
  const values = {
    [STORAGE_KEYS.commitments]: commitments,
    [STORAGE_KEYS.commitmentDay]: getDayKey(new Date(), dayStart),
  };
  if (hasExtensionStorage()) {
    await chrome.storage.local.set(values);
    return;
  }
  localStorage.setItem(STORAGE_KEYS.commitments, JSON.stringify(commitments));
  localStorage.setItem(STORAGE_KEYS.commitmentDay, values[STORAGE_KEYS.commitmentDay]);
}

export async function saveSettings(settings: DaymarkSettings): Promise<void> {
  if (hasExtensionStorage()) {
    await chrome.storage.local.set({ [STORAGE_KEYS.settings]: settings });
    return;
  }
  localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
}

export async function saveSiteRules(siteRules: SiteRule[]): Promise<void> {
  if (hasExtensionStorage()) {
    await chrome.storage.local.set({ [STORAGE_KEYS.siteRules]: siteRules });
    return;
  }
  localStorage.setItem(STORAGE_KEYS.siteRules, JSON.stringify(siteRules));
}
