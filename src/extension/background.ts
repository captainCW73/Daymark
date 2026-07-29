import { MESSAGE_TYPES, STORAGE_KEYS, type DaymarkSettings } from "../domain/state";
import { loadState } from "../domain/storage";
import { formatCompact, getDayKey, getWindowState } from "../domain/time";

const PULSE_ALARM = "daymark.pulse";
const CONTENT_SCRIPT_PREFIX = "daymark-interceptor-";
const BEACON_SCRIPT_ID = "daymark-beacon";
let syncQueue = Promise.resolve();
let beaconSyncQueue = Promise.resolve();
let usageQueue = Promise.resolve();

function runPulse() {
  void updatePulse().catch((error) => console.error("Daymark pulse update failed", error));
}

function queueUsage(payload: { dayKey: string; hostname: string; totalSeconds: number; distractingSeconds: number; siteSeconds: number }, sendResponse: (response: { ok: boolean }) => void) {
  usageQueue = usageQueue.then(async () => {
    const stored = await chrome.storage.local.get(STORAGE_KEYS.usage);
    const current = stored[STORAGE_KEYS.usage] as { dayKey: string; totalSeconds: number; distractingSeconds: number; sites: Record<string, number> } | undefined;
    if (current && current.dayKey > payload.dayKey) return;
    const base = current?.dayKey === payload.dayKey ? current : { dayKey: payload.dayKey, totalSeconds: 0, distractingSeconds: 0, sites: {} };
    await chrome.storage.local.set({ [STORAGE_KEYS.usage]: { ...base, totalSeconds: base.totalSeconds + payload.totalSeconds, distractingSeconds: base.distractingSeconds + payload.distractingSeconds, sites: { ...base.sites, [payload.hostname]: (base.sites[payload.hostname] ?? 0) + payload.siteSeconds } } });
  }).then(() => sendResponse({ ok: true })).catch((error) => { console.error("Daymark usage update failed", error); sendResponse({ ok: false }); });
}

async function syncInterceptors() {
  const { siteRules } = await loadState();
  const registered = await chrome.scripting.getRegisteredContentScripts();
  const currentIds = registered.filter((script) => script.id.startsWith(CONTENT_SCRIPT_PREFIX)).map((script) => script.id);
  if (currentIds.length) await chrome.scripting.unregisterContentScripts({ ids: currentIds });

  const scripts: chrome.scripting.RegisteredContentScript[] = [];
  for (const rule of siteRules.filter((item) => item.enabled)) {
    if (await chrome.permissions.contains({ origins: rule.origins })) {
      scripts.push({ id: `${CONTENT_SCRIPT_PREFIX}${rule.id}`, matches: rule.origins, js: ["assets/content.js"], runAt: "document_start", allFrames: false, persistAcrossSessions: true });
    }
  }
  if (scripts.length) await chrome.scripting.registerContentScripts(scripts);
}

function queueInterceptorSync() {
  syncQueue = syncQueue.then(syncInterceptors).catch((error) => console.error("Daymark interceptor sync failed", error));
}

async function syncBeacon() {
  const { settings } = await loadState();
  const registered = await chrome.scripting.getRegisteredContentScripts({ ids: [BEACON_SCRIPT_ID] });
  if (registered.length) await chrome.scripting.unregisterContentScripts({ ids: [BEACON_SCRIPT_ID] });
  const granted = await chrome.permissions.contains({ origins: ["<all_urls>"] });
  if (settings.beaconEnabled && granted) {
    await chrome.scripting.registerContentScripts([{
      id: BEACON_SCRIPT_ID,
      matches: ["<all_urls>"],
      js: ["assets/beacon.js"],
      runAt: "document_idle",
      allFrames: false,
      persistAcrossSessions: true,
    }]);
  }
}

function queueBeaconSync() {
  beaconSyncQueue = beaconSyncQueue.then(syncBeacon).catch((error) => console.error("Daymark beacon sync failed", error));
}

async function updatePulse() {
  const { settings } = await loadState();
  const now = new Date();
  const focusKey = getDayKey(now, settings.focusStart);
  const basePause = settings.focusPauseDayKey === focusKey ? settings.focusPauseOffsetMs : 0;
  const nominalFocusStart = getWindowState(now, settings.focusStart, settings.focusEnd).start.getTime();
  const livePause = settings.focusPauseStartedAt ? Math.max(0, Math.min(now.getTime(), settings.pausedUntil ?? now.getTime()) - Math.max(settings.focusPauseStartedAt, nominalFocusStart)) : 0;
  const focus = getWindowState(new Date(now.getTime() - basePause - livePause), settings.focusStart, settings.focusEnd);
  const paused = Boolean(settings.pausedUntil && settings.pausedUntil > now.getTime());
  const hours = Math.floor(focus.remainingMs / 3_600_000);
  const text = paused ? "Ⅱ" : focus.active ? (hours >= 1 ? `${hours}h` : "<1h") : "—";
  await chrome.action.setBadgeText({ text });
  await chrome.action.setBadgeBackgroundColor({ color: paused ? "#45525F" : hours < 1 && focus.active ? "#F1A132" : "#276E96" });
  await chrome.action.setBadgeTextColor({ color: "#F2EEE3" });
  await maybeNotify(settings, focus.remainingMs, focus.active, now);
}

async function maybeNotify(settings: DaymarkSettings, remainingMs: number, active: boolean, now: Date) {
  if (!settings.notificationsEnabled || !active || (settings.pausedUntil && settings.pausedUntil > now.getTime())) return;
  const remainingMinutes = Math.ceil(remainingMs / 60_000);
  const threshold = [120, 60].find((minutes) => remainingMinutes <= minutes && remainingMinutes > minutes - 2);
  if (!threshold) return;
  const key = `${getDayKey(now, settings.dayStart)}-${threshold}`;
  const stored = await chrome.storage.local.get(STORAGE_KEYS.notificationKey);
  if (stored[STORAGE_KEYS.notificationKey] === key) return;
  await chrome.storage.local.set({ [STORAGE_KEYS.notificationKey]: key });
  await chrome.notifications.create(`daymark-${key}`, {
    type: "basic",
    iconUrl: "icons/icon128.png",
    title: `${formatCompact(remainingMs)} left in focus`,
    message: threshold === 60 ? "One clear hour. Choose it deliberately." : "Protect the next block before the day decides for you.",
    priority: 0,
  });
}

chrome.runtime.onInstalled.addListener((details) => {
  void chrome.alarms.create(PULSE_ALARM, { periodInMinutes: 1 });
  runPulse();
  queueInterceptorSync();
  queueBeaconSync();
  if (details.reason === "install") void chrome.runtime.openOptionsPage();
});

chrome.runtime.onStartup.addListener(() => { runPulse(); queueInterceptorSync(); queueBeaconSync(); });
chrome.alarms.onAlarm.addListener((alarm) => { if (alarm.name === PULSE_ALARM) runPulse(); });
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type === "daymark.recordUsage") { queueUsage(message.payload, sendResponse); return true; }
  if (message?.type === MESSAGE_TYPES.syncInterceptors) queueInterceptorSync();
  if (message?.type === MESSAGE_TYPES.syncBeacon) queueBeaconSync();
});
chrome.storage.onChanged.addListener((changes) => {
  runPulse();
  if (changes[STORAGE_KEYS.siteRules]) queueInterceptorSync();
  if (changes[STORAGE_KEYS.settings]) queueBeaconSync();
});
chrome.permissions.onAdded.addListener(() => { queueInterceptorSync(); queueBeaconSync(); });
chrome.permissions.onRemoved.addListener(() => { queueInterceptorSync(); queueBeaconSync(); });
