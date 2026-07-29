import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  defaultCommitments,
  defaultSettings,
  defaultSiteRules,
  demoCommitments,
  MESSAGE_TYPES,
  STORAGE_KEYS,
  type Commitment,
  type DaymarkSettings,
  type SiteRule,
} from "./domain/state";
import { loadState, saveCommitments, saveSettings, saveSiteRules } from "./domain/storage";
import { getDayKey, getWindowState } from "./domain/time";

const DEMO_FOCUS_MS = (2 * 3600 + 14 * 60 + 37) * 1000;
const DEMO_DAY_MS = (6 * 3600 + 42 * 60 + 18) * 1000;

function makeId() {
  return globalThis.crypto?.randomUUID?.() ?? `task-${Date.now()}`;
}

export function useDaymark(demo = false, fixedNow?: Date) {
  const [now, setNow] = useState(() => fixedNow ?? new Date());
  const [settings, setSettingsState] = useState<DaymarkSettings>(defaultSettings);
  const [commitments, setCommitments] = useState<Commitment[]>(demo ? demoCommitments : defaultCommitments);
  const [siteRules, setSiteRules] = useState<SiteRule[]>(defaultSiteRules);
  const siteRulesRef = useRef(siteRules);
  const ruleQueueRef = useRef<Promise<void>>(Promise.resolve());
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (demo) { setSettingsState(defaultSettings); setCommitments(demoCommitments); setSiteRules(defaultSiteRules); setReady(true); return; }
    void loadState().then((state) => {
      setSettingsState(state.settings);
      setCommitments(state.commitments);
      setSiteRules(state.siteRules);
      setReady(true);
    });
  }, [demo]);

  useEffect(() => { siteRulesRef.current = siteRules; }, [siteRules]);

  useEffect(() => {
    if (fixedNow) {
      setNow(fixedNow);
      return;
    }
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, [fixedNow?.getTime()]);

  useEffect(() => {
    if (demo || typeof chrome === "undefined" || !chrome.storage?.onChanged) return;
    const onChange = (changes: Record<string, chrome.storage.StorageChange>) => {
      if (changes[STORAGE_KEYS.settings]?.newValue) setSettingsState({ ...defaultSettings, ...(changes[STORAGE_KEYS.settings].newValue as Partial<DaymarkSettings>) });
      if (changes[STORAGE_KEYS.commitments]?.newValue) setCommitments(changes[STORAGE_KEYS.commitments].newValue as Commitment[]);
      if (changes[STORAGE_KEYS.siteRules]?.newValue) {
        const next = changes[STORAGE_KEYS.siteRules].newValue as SiteRule[];
        siteRulesRef.current = next;
        setSiteRules(next);
      }
    };
    chrome.storage.onChanged.addListener(onChange);
    return () => chrome.storage.onChanged.removeListener(onChange);
  }, [demo]);

  const paused = Boolean(settings.pausedUntil && settings.pausedUntil > now.getTime());
  const pauseDayKey = getDayKey(now, settings.focusStart);
  const storedPauseOffset = settings.focusPauseDayKey === pauseDayKey ? settings.focusPauseOffsetMs : 0;
  const nominalFocusStart = getWindowState(now, settings.focusStart, settings.focusEnd).start.getTime();
  const currentPauseOffset = settings.focusPauseStartedAt
    ? Math.max(0, Math.min(now.getTime(), settings.pausedUntil ?? now.getTime()) - Math.max(settings.focusPauseStartedAt, nominalFocusStart))
    : 0;
  const totalPauseOffset = storedPauseOffset + currentPauseOffset;
  const focusClockNow = new Date(now.getTime() - totalPauseOffset);
  const focusWindow = useMemo(() => {
    const state = getWindowState(focusClockNow, settings.focusStart, settings.focusEnd);
    return {
      ...state,
      start: new Date(state.start.getTime() + totalPauseOffset),
      end: new Date(state.end.getTime() + totalPauseOffset),
    };
  }, [focusClockNow.getTime(), settings.focusStart, settings.focusEnd, totalPauseOffset]);
  const dayWindow = useMemo(() => getWindowState(now, settings.dayStart, settings.dayEnd), [now, settings.dayStart, settings.dayEnd]);

  const persistCommitments = useCallback((next: Commitment[]) => {
    setCommitments(next);
    if (!demo) void saveCommitments(next, settings.dayStart);
  }, [demo, settings.dayStart]);

  const toggleCommitment = useCallback((id: string, viaKeyboard = false) => {
    if (viaKeyboard) {
      document.documentElement.dataset.keyboardUpdate = "true";
      window.setTimeout(() => delete document.documentElement.dataset.keyboardUpdate, 80);
    }
    persistCommitments(commitments.map((item) => item.id === id ? { ...item, completed: !item.completed } : item));
  }, [commitments, persistCommitments]);

  const updateCommitment = useCallback((id: string, text: string) => {
    persistCommitments(commitments.map((item) => item.id === id ? { ...item, text: text.trim().slice(0, 80) } : item));
  }, [commitments, persistCommitments]);

  const addCommitment = useCallback((text: string) => {
    const clean = text.trim().slice(0, 80);
    if (!clean) return;
    persistCommitments([...commitments, { id: makeId(), text: clean, completed: false }]);
  }, [commitments, persistCommitments]);

  const deleteCommitment = useCallback((id: string) => {
    persistCommitments(commitments.filter((item) => item.id !== id));
  }, [commitments, persistCommitments]);

  const updateSettings = useCallback((next: DaymarkSettings) => {
    setSettingsState(next);
    if (!demo) void saveSettings(next);
  }, [demo]);

  const setPaused = useCallback((paused: boolean) => {
    setSettingsState((current) => {
      const timestamp = fixedNow?.getTime() ?? Date.now();
      const key = getDayKey(new Date(timestamp), current.focusStart);
      const baseOffset = current.focusPauseDayKey === key ? current.focusPauseOffsetMs : 0;
      const focusStart = getWindowState(new Date(timestamp), current.focusStart, current.focusEnd).start.getTime();
      const priorPause = current.focusPauseStartedAt
        ? Math.max(0, Math.min(timestamp, current.pausedUntil ?? timestamp) - Math.max(current.focusPauseStartedAt, focusStart))
        : 0;
      const next = paused
        ? { ...current, pausedUntil: timestamp + 60 * 60_000, focusPauseStartedAt: timestamp, focusPauseOffsetMs: baseOffset + priorPause, focusPauseDayKey: key }
        : { ...current, pausedUntil: null, focusPauseStartedAt: null, focusPauseOffsetMs: baseOffset + priorPause, focusPauseDayKey: key };
      if (!demo) void saveSettings(next);
      return next;
    });
  }, [demo, fixedNow]);

  const updateSiteRule = useCallback(async (id: string, patch: Partial<SiteRule>): Promise<boolean> => {
    const current = siteRulesRef.current.find((rule) => rule.id === id);
    if (!current) return false;
    if (patch.enabled && typeof chrome !== "undefined" && chrome.permissions?.request) {
      const alreadyGranted = await chrome.permissions.contains({ origins: current.origins });
      const granted = alreadyGranted || await chrome.permissions.request({ origins: current.origins });
      if (!granted) return false;
    }
    const mutation = async () => {
      const next = siteRulesRef.current.map((rule) => rule.id === id ? { ...rule, ...patch } : rule);
      siteRulesRef.current = next;
      setSiteRules(next);
      if (!demo) {
        await saveSiteRules(next);
        if (typeof chrome !== "undefined" && chrome.runtime?.sendMessage) await chrome.runtime.sendMessage({ type: MESSAGE_TYPES.syncInterceptors });
      }
    };
    const run = ruleQueueRef.current.then(mutation, mutation);
    ruleQueueRef.current = run.then(() => undefined, () => undefined);
    await run;
    return true;
  }, [demo]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.repeat || event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement || event.target instanceof HTMLSelectElement || event.target instanceof HTMLElement && event.target.isContentEditable) return;
      const index = Number(event.key) - 1;
      if (index >= 0 && index < commitments.length) {
        event.preventDefault();
        toggleCommitment(commitments[index].id, true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [commitments, toggleCommitment]);

  const pauseRemainingMs = paused ? Math.max(0, (settings.pausedUntil ?? 0) - now.getTime()) : 0;

  return {
    now,
    ready,
    settings,
    commitments,
    siteRules,
    paused,
    pauseRemainingMs,
    focus: { ...focusWindow, remainingMs: demo ? DEMO_FOCUS_MS : focusWindow.remainingMs, elapsedPercent: demo ? 72 : focusWindow.elapsedPercent },
    day: { ...dayWindow, remainingMs: demo ? DEMO_DAY_MS : dayWindow.remainingMs, elapsedPercent: demo ? 64 : dayWindow.elapsedPercent },
    toggleCommitment,
    updateCommitment,
    addCommitment,
    deleteCommitment,
    updateSettings,
    setPaused,
    updateSiteRule,
  };
}
