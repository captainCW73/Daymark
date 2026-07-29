export {};

type ClockTime = `${number}:${number}`;
type Settings = { dayStart: ClockTime; dayEnd: ClockTime; focusStart: ClockTime; focusEnd: ClockTime; beaconEnabled: boolean; workTimerEnabled: boolean; pausedUntil: number | null; focusPauseStartedAt: number | null; focusPauseOffsetMs: number; focusPauseDayKey: string | null };
type SiteRule = { id: string; hostname: string; enabled: boolean };
type Usage = { dayKey: string; totalSeconds: number; distractingSeconds: number; sites: Record<string, number> };

const KEYS = { settings: "daymark.settings.v1", siteRules: "daymark.siteRules.v1", usage: "daymark.usage.v1" };
const DEFAULTS: Settings = { dayStart: "07:00", dayEnd: "22:00", focusStart: "09:00", focusEnd: "17:00", beaconEnabled: false, workTimerEnabled: false, pausedUntil: null, focusPauseStartedAt: null, focusPauseOffsetMs: 0, focusPauseDayKey: null };
const HOST_ID = "daymark-chrono-spine";
const MINUTE = 60_000;
const BUILTIN_DISTRACTIONS = ["youtube.com", "reddit.com", "instagram.com", "x.com", "tiktok.com"];
const hasExtensionStorage = typeof chrome !== "undefined" && Boolean(chrome.storage?.local);

function parseClock(value: ClockTime) {
  const [hours, minutes] = value.split(":").map(Number);
  return hours * 60 + minutes;
}

function atMinute(base: Date, minuteOfDay: number) {
  const value = new Date(base);
  value.setHours(Math.floor(minuteOfDay / 60), minuteOfDay % 60, 0, 0);
  return value;
}

function dayState(now: Date, startValue: ClockTime, endValue: ClockTime) {
  const startMinute = parseClock(startValue);
  const endMinute = parseClock(endValue);
  const duration = ((endMinute - startMinute + 1440) % 1440 || 1440) * MINUTE;
  let start = atMinute(now, startMinute);
  let end = new Date(start.getTime() + duration);
  if (now < start && now.getTime() < start.getTime() - 86_400_000 + duration) {
    start = new Date(start.getTime() - 86_400_000);
    end = new Date(start.getTime() + duration);
  }
  const active = now >= start && now < end;
  const elapsed = Math.max(0, Math.min(duration, now.getTime() - start.getTime()));
  return { active, remainingMs: active ? end.getTime() - now.getTime() : 0, elapsedPercent: elapsed / duration * 100, start };
}

function dayKey(now: Date, dayStart: ClockTime) {
  const boundary = atMinute(now, parseClock(dayStart));
  if (now < boundary) boundary.setDate(boundary.getDate() - 1);
  return `${boundary.getFullYear()}-${String(boundary.getMonth() + 1).padStart(2, "0")}-${String(boundary.getDate()).padStart(2, "0")}`;
}

function clock(ms: number) {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor(totalSeconds % 3600 / 60);
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

function usageTime(seconds: number) {
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  return minutes < 60 ? `${minutes}m` : `${Math.floor(minutes / 60)}h${String(minutes % 60).padStart(2, "0")}`;
}

async function getValues() {
  if (hasExtensionStorage) return chrome.storage.local.get([KEYS.settings, KEYS.siteRules, KEYS.usage]);
  return {
    [KEYS.settings]: JSON.parse(localStorage.getItem(KEYS.settings) ?? "null"),
    [KEYS.siteRules]: JSON.parse(localStorage.getItem(KEYS.siteRules) ?? "null"),
    [KEYS.usage]: JSON.parse(localStorage.getItem(KEYS.usage) ?? "null"),
  };
}

async function setUsage(usage: Usage) {
  if (hasExtensionStorage) await chrome.storage.local.set({ [KEYS.usage]: usage });
  else localStorage.setItem(KEYS.usage, JSON.stringify(usage));
}

async function run() {
  if (window.top !== window || document.getElementById(HOST_ID)) return;
  const values = await getValues();
  let settings = { ...DEFAULTS, ...(values[KEYS.settings] as Partial<Settings> | undefined) };
  let rules = (values[KEYS.siteRules] as SiteRule[] | undefined) ?? [];
  if (!hasExtensionStorage && new URLSearchParams(location.search).has("distraction")) rules = [{ id: "preview", hostname: location.hostname, enabled: true }];
  if (!settings.beaconEnabled) return;

  const today = dayKey(new Date(), settings.dayStart);
  let usage = (values[KEYS.usage] as Usage | undefined) ?? { dayKey: today, totalSeconds: 0, distractingSeconds: 0, sites: {} };
  if (usage.dayKey !== today) usage = { dayKey: today, totalSeconds: 0, distractingSeconds: 0, sites: {} };
  type Pending = { total: number; distracting: number; site: number };
  const pendingByDay = new Map<string, Pending>();
  const pendingFor = (key: string) => {
    const current = pendingByDay.get(key) ?? { total: 0, distracting: 0, site: 0 };
    pendingByDay.set(key, current);
    return current;
  };
  let sessionSeconds = 0;
  let flushQueue = Promise.resolve();
  let timer: number | null = null;
  const hostname = location.hostname.replace(/^www\./, "") || "this page";
  const matchesHost = (candidate: string) => hostname === candidate || hostname.endsWith(`.${candidate}`);
  const isDistracting = () => BUILTIN_DISTRACTIONS.some(matchesHost) || rules.some((rule) => rule.enabled && matchesHost(rule.hostname));

  const host = document.createElement("div");
  host.id = HOST_ID;
  const shadow = host.attachShadow({ mode: "open" });
  shadow.innerHTML = `<style>
    :host{all:initial;color-scheme:dark;height:148px;pointer-events:auto;position:fixed;right:0;top:50%;transform:translateY(-50%);width:14px;z-index:2147483646}
    *{box-sizing:border-box}.spine{--marker-y:0px;color:#f2eee3;font-family:"SFMono-Regular",Menlo,Consolas,monospace;height:148px;pointer-events:none;position:absolute;right:0;top:0;width:96px}.rail-zone{height:148px;pointer-events:auto;position:absolute;right:0;top:0;width:14px}.rail{background:rgba(38,52,62,.72);border-radius:2px 0 0 2px;height:148px;overflow:hidden;position:absolute;right:0;top:0;width:4px}.rail--work{border-radius:2px;display:none;right:8px;width:3px}.spine.has-work .rail--work{display:block}.fill{background:#58c7fa;border-radius:inherit;bottom:0;height:100%;position:absolute;transform:scaleY(0);transform-origin:bottom;width:100%;transition:transform 1s linear}.rail--work .fill{background:repeating-linear-gradient(to bottom,#c8e9f6 0 5px,transparent 5px 9px)}.now{background:#f1a132;border-radius:2px 0 0 2px;height:2px;position:absolute;right:0;top:0;transform:translateY(0);transition:transform 1s linear;width:7px}.readout{background:rgba(7,16,22,.94);border:1px solid rgba(88,199,250,.18);border-radius:5px;display:flex;flex-direction:column;gap:5px;opacity:0;padding:6px 7px;position:absolute;right:14px;top:0;transform:translate(5px,calc(var(--marker-y) - 50%));transition:opacity 120ms ease-out,transform 160ms cubic-bezier(.16,1,.3,1),visibility 0s 160ms;visibility:hidden;width:78px}.rail-zone:hover + .readout,.spine.is-peeking .readout{opacity:1;transform:translate(0,calc(var(--marker-y) - 50%));transition-delay:0s;visibility:visible}.row{align-items:center;display:grid;gap:4px;grid-template-columns:7px 1fr auto;white-space:nowrap}.row i{background:#58c7fa;border-radius:2px;height:2px;width:7px}.row b{color:#71818d;font-size:6px;font-weight:500;letter-spacing:.1em}.row strong{font-size:9px;font-weight:500;letter-spacing:-.03em}.row--work{display:none}.row--work i{background:repeating-linear-gradient(to right,#c8e9f6 0 2px,transparent 2px 3px)}.row--work strong{color:#c8e9f6}.spine.has-work .row--work{display:grid}.row--waste{display:none}.row--waste i{background:#f1a132}.row--waste strong{color:#f1a132}.spine.is-distracting .rail--day .fill{background:#f1a132}.spine.is-distracting .row--day i{background:#f1a132}.spine.is-distracting .row--waste{display:grid}
    @media(max-width:520px){:host{height:120px}.spine{height:120px;width:94px}.rail-zone,.rail{height:120px}.readout{display:none}}
    @media(prefers-reduced-motion:reduce){.fill,.now,.readout{transition:none}}
    @media print{.spine{display:none}}
  </style><aside class="spine" role="status" aria-live="off"><div class="rail-zone" aria-hidden="true"><div class="rail rail--day"><i class="fill fill--day"></i></div><div class="rail rail--work"><i class="fill fill--work"></i></div><b class="now"></b></div><div class="readout"><span class="row row--day"><i></i><b>DAY</b><strong>00:00</strong></span><span class="row row--work"><i></i><b>WORK</b><strong>00:00</strong></span><span class="row row--waste"><i></i><b>WASTE</b><strong>0s</strong></span></div></aside>`;
  document.documentElement.append(host);

  const spine = shadow.querySelector<HTMLElement>(".spine")!;
  const railZone = shadow.querySelector<HTMLElement>(".rail-zone")!;
  const timeValue = shadow.querySelector<HTMLElement>(".row--day strong")!;
  const dayFill = shadow.querySelector<HTMLElement>(".fill--day")!;
  const workFill = shadow.querySelector<HTMLElement>(".fill--work")!;
  const marker = shadow.querySelector<HTMLElement>(".now")!;
  const wasteValue = shadow.querySelector<HTMLElement>(".row--waste strong")!;
  const workValue = shadow.querySelector<HTMLElement>(".row--work strong")!;
  railZone.addEventListener("pointerenter", () => spine.classList.add("is-peeking"));
  railZone.addEventListener("pointerleave", () => spine.classList.remove("is-peeking"));

  const render = () => {
    const now = new Date();
    const day = dayState(now, settings.dayStart, settings.dayEnd);
    const focusKey = dayKey(now, settings.focusStart);
    const basePause = settings.focusPauseDayKey === focusKey ? settings.focusPauseOffsetMs : 0;
    const nominalFocusStart = dayState(now, settings.focusStart, settings.focusEnd).start.getTime();
    const livePause = settings.focusPauseStartedAt
      ? Math.max(0, Math.min(now.getTime(), settings.pausedUntil ?? now.getTime()) - Math.max(settings.focusPauseStartedAt, nominalFocusStart))
      : 0;
    const work = dayState(new Date(now.getTime() - basePause - livePause), settings.focusStart, settings.focusEnd);
    const used = Math.max(0, Math.min(100, day.elapsedPercent));
    const workUsed = Math.max(0, Math.min(100, work.elapsedPercent));
    const distracting = isDistracting();
    const currentKey = dayKey(now, settings.dayStart);
    const currentPending = pendingFor(currentKey);
    const wasted = (usage.dayKey === currentKey ? usage.distractingSeconds : 0) + currentPending.distracting;
    timeValue.textContent = clock(day.remainingMs);
    const railHeight = matchMedia("(max-width:520px)").matches ? 120 : 148;
    dayFill.style.transform = `scaleY(${Math.max(0, 1 - used / 100)})`;
    workFill.style.transform = `scaleY(${Math.max(0, 1 - workUsed / 100)})`;
    marker.style.transform = `translateY(${used / 100 * railHeight}px)`;
    spine.style.setProperty("--marker-y", `${used / 100 * railHeight}px`);
    wasteValue.textContent = usageTime(wasted);
    workValue.textContent = clock(work.remainingMs);
    spine.classList.toggle("is-distracting", distracting);
    spine.classList.toggle("has-work", settings.workTimerEnabled);
    spine.setAttribute("aria-label", distracting
      ? `${clock(day.remainingMs)} left today. ${settings.workTimerEnabled ? `${clock(work.remainingMs)} left at work. ` : ""}${usageTime(wasted)} distraction time today.`
      : `${clock(day.remainingMs)} left today. ${settings.workTimerEnabled ? `${clock(work.remainingMs)} left at work. ` : ""}${usageTime(sessionSeconds)} on this visit.`);
  };

  const flush = () => {
    flushQueue = flushQueue.then(async () => {
      const snapshots = [...pendingByDay].map(([key, pending]) => [key, { ...pending }] as const).filter(([, pending]) => pending.total > 0);
      for (const [key, pending] of snapshots) {
        if (hasExtensionStorage) {
          const response = await chrome.runtime.sendMessage({ type: "daymark.recordUsage", payload: { dayKey: key, hostname, totalSeconds: pending.total, distractingSeconds: pending.distracting, siteSeconds: pending.site } }) as { ok?: boolean } | undefined;
          if (!response?.ok) throw new Error("Usage write rejected");
          if (key === dayKey(new Date(), settings.dayStart)) {
            const base = usage.dayKey === key ? usage : { dayKey: key, totalSeconds: 0, distractingSeconds: 0, sites: {} };
            usage = { ...base, totalSeconds: base.totalSeconds + pending.total, distractingSeconds: base.distractingSeconds + pending.distracting, sites: { ...base.sites, [hostname]: (base.sites[hostname] ?? 0) + pending.site } };
          }
        } else {
          const valuesNow = await getValues();
          const stored = valuesNow[KEYS.usage] as Usage | undefined;
          const base = stored?.dayKey === key ? stored : { dayKey: key, totalSeconds: 0, distractingSeconds: 0, sites: {} };
          const next = { ...base, totalSeconds: base.totalSeconds + pending.total, distractingSeconds: base.distractingSeconds + pending.distracting, sites: { ...base.sites, [hostname]: (base.sites[hostname] ?? 0) + pending.site } };
          await setUsage(next);
          if (key === dayKey(new Date(), settings.dayStart)) usage = next;
        }
        const current = pendingFor(key);
        current.total -= pending.total;
        current.distracting -= pending.distracting;
        current.site -= pending.site;
        if (!current.total) pendingByDay.delete(key);
      }
    }).catch((error) => console.error("Daymark usage flush failed", error));
    return flushQueue;
  };

  const tick = () => {
    const now = new Date();
    const day = dayState(now, settings.dayStart, settings.dayEnd);
    if (day.active && document.visibilityState === "visible" && document.hasFocus()) {
      const pending = pendingFor(dayKey(now, settings.dayStart));
      pending.total += 1;
      sessionSeconds += 1;
      pending.site += 1;
      if (isDistracting()) pending.distracting += 1;
      if (pending.total >= 15) void flush();
    }
    render();
  };

  const start = () => {
    if (!settings.beaconEnabled || timer !== null) return;
    if (!host.isConnected) document.documentElement.append(host);
    timer = window.setInterval(tick, 1000);
    render();
  };

  const stop = () => {
    if (timer !== null) window.clearInterval(timer);
    timer = null;
    void flush();
    host.remove();
  };

  start();

  window.addEventListener("pagehide", stop);
  window.addEventListener("pageshow", () => start());
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") void flush(); });
  if (hasExtensionStorage) chrome.storage.onChanged.addListener((changes) => {
    if (changes[KEYS.settings]?.newValue) {
      settings = { ...DEFAULTS, ...(changes[KEYS.settings].newValue as Partial<Settings>) };
      if (!settings.beaconEnabled) { stop(); return; }
      start();
    }
    if (changes[KEYS.siteRules]?.newValue) rules = changes[KEYS.siteRules].newValue as SiteRule[];
    render();
  });
}

void run();
