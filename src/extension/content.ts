export {};

type ClockTime = `${number}:${number}`;
type Settings = { dayStart: ClockTime; dayEnd: ClockTime; focusStart: ClockTime; focusEnd: ClockTime; interceptorEnabled: boolean; interceptorMode: "focus" | "day" | "always"; pausedUntil: number | null; focusPauseStartedAt: number | null; focusPauseOffsetMs: number; focusPauseDayKey: string | null };
type SiteRule = { id: string; label: string; hostname: string; enabled: boolean; cooldownMinutes: number; visitCostMinutes: number };

const KEYS = { settings: "daymark.settings.v1", siteRules: "daymark.siteRules.v1", intercepts: "daymark.intercepts.v1" };
const DEFAULT_SETTINGS: Settings = { dayStart: "07:00", dayEnd: "22:00", focusStart: "09:00", focusEnd: "17:00", interceptorEnabled: true, interceptorMode: "focus", pausedUntil: null, focusPauseStartedAt: null, focusPauseOffsetMs: 0, focusPauseDayKey: null };
const HOST_ID = "daymark-interceptor-host";
const MINUTE = 60_000;

function windowState(now: Date, startValue: ClockTime, endValue: ClockTime) {
  const parse = (value: ClockTime) => value.split(":").map(Number) as [number, number];
  const [startHour, startMinute] = parse(startValue);
  const [endHour, endMinute] = parse(endValue);
  const start = new Date(now);
  start.setHours(startHour, startMinute, 0, 0);
  const duration = ((endHour * 60 + endMinute - startHour * 60 - startMinute + 1440) % 1440 || 1440) * MINUTE;
  let end = new Date(start.getTime() + duration);
  if (now < start && now.getTime() < start.getTime() - 86_400_000 + duration) {
    start.setDate(start.getDate() - 1);
    end = new Date(start.getTime() + duration);
  }
  const active = now >= start && now < end;
  const elapsed = Math.max(0, Math.min(duration, now.getTime() - start.getTime()));
  return { active, remainingMs: active ? end.getTime() - now.getTime() : 0, elapsedPercent: elapsed / duration * 100, start };
}

function compact(ms: number) {
  const minutes = Math.max(0, Math.floor(ms / MINUTE));
  return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
}

function dayKey(now: Date, startValue: ClockTime) {
  const [hours, minutes] = startValue.split(":").map(Number);
  const boundary = new Date(now);
  boundary.setHours(hours, minutes, 0, 0);
  if (now < boundary) boundary.setDate(boundary.getDate() - 1);
  return `${boundary.getFullYear()}-${String(boundary.getMonth() + 1).padStart(2, "0")}-${String(boundary.getDate()).padStart(2, "0")}`;
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]!);
}

function arc(percent: number, color: string, radius: number) {
  return `<path d="M ${90 - radius} 82 A ${radius} ${radius} 0 0 1 ${90 + radius} 82" pathLength="100" stroke="${color}" stroke-dasharray="${Math.max(0, Math.min(100, percent))} 100"/>`;
}

async function run() {
  if (window.top !== window || document.getElementById(HOST_ID)) return;
  const values = await chrome.storage.local.get([KEYS.settings, KEYS.siteRules, KEYS.intercepts]);
  const settings = { ...DEFAULT_SETTINGS, ...(values[KEYS.settings] as Partial<Settings> | undefined) };
  const rules = (values[KEYS.siteRules] as SiteRule[] | undefined) ?? [];
  const rule = rules.find((item) => item.enabled && (location.hostname === item.hostname || location.hostname.endsWith(`.${item.hostname}`)));
  if (!settings.interceptorEnabled || !rule || (settings.pausedUntil && settings.pausedUntil > Date.now())) return;
  const now = new Date();
  const focusKey = dayKey(now, settings.focusStart);
  const basePause = settings.focusPauseDayKey === focusKey ? settings.focusPauseOffsetMs : 0;
  const nominalFocusStart = windowState(now, settings.focusStart, settings.focusEnd).start.getTime();
  const livePause = settings.focusPauseStartedAt ? Math.max(0, Math.min(now.getTime(), settings.pausedUntil ?? now.getTime()) - Math.max(settings.focusPauseStartedAt, nominalFocusStart)) : 0;
  const focus = windowState(new Date(now.getTime() - basePause - livePause), settings.focusStart, settings.focusEnd);
  const day = windowState(now, settings.dayStart, settings.dayEnd);
  if (settings.interceptorMode === "focus" && !focus.active) return;
  if (settings.interceptorMode === "day" && !day.active) return;
  const intercepts = (values[KEYS.intercepts] as Record<string, number> | undefined) ?? {};
  if (Date.now() - (intercepts[rule.id] ?? 0) < rule.cooldownMinutes * MINUTE) return;

  const protectedWindow = settings.interceptorMode === "day" ? day : focus;
  const afterMs = Math.max(0, protectedWindow.remainingMs - rule.visitCostMinutes * MINUTE);
  const safeLabel = escapeHtml(rule.label);
  const host = document.createElement("div");
  host.id = HOST_ID;
  const shadow = host.attachShadow({ mode: "open" });
  shadow.innerHTML = `<style>
    :host{all:initial;position:fixed;inset:0;z-index:2147483647;color-scheme:dark}*{box-sizing:border-box}
    .veil{align-items:center;background:#071016;color:#f2eee3;display:flex;font-family:Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;height:100vh;justify-content:center;padding:28px;text-align:center;width:100vw}.panel{align-items:center;display:flex;flex-direction:column;max-width:440px;width:100%}
    .mark{height:98px;margin-bottom:6px;width:180px}.mark path{fill:none;stroke-linecap:round;stroke-width:5}.track{stroke:#26343e}.context{color:#7f8b96;font:11px "SFMono-Regular",Menlo,monospace;margin:0 0 16px}.focus{color:#58c7fa}.day{color:#f1a132}.dot{margin:0 7px}
    h1{font-size:24px;font-weight:570;letter-spacing:-.03em;margin:0 0 9px}.cost{color:#7f8b96;font-size:13px;line-height:1.55;margin:0 0 26px}.cost strong{color:#f2eee3;font-weight:570}.actions{display:grid;gap:10px;width:min(100%,340px)}
    button{border-radius:14px;cursor:pointer;font:500 13px Inter,-apple-system,sans-serif;min-height:50px;padding:0 20px;transition:background .16s ease,border-color .16s ease,transform .12s ease}button:active{transform:scale(.98)}.back{background:#2278af;border:1px solid #58c7fa;color:white}.continue{background:#101920;border:1px solid #3c4954;color:#a1a9af}.continue:disabled{cursor:not-allowed;opacity:.65}.pause{background:transparent;border:0;color:#6f7d88;font-size:11px;min-height:36px}.pause:hover{color:#f2eee3}@media(prefers-reduced-motion:reduce){button{transition:none}}
  </style><div class="veil"><main class="panel" role="dialog" aria-modal="true" aria-labelledby="daymark-title">
    <svg class="mark" viewBox="0 0 180 94" aria-hidden="true"><path class="track" d="M 30 82 A 60 60 0 0 1 150 82"/><path class="track" d="M 42 82 A 48 48 0 0 1 138 82"/>${arc(focus.elapsedPercent, "#58c7fa", 60)}${arc(day.elapsedPercent, "#f1a132", 48)}</svg>
    <p class="context"><span class="focus">${compact(focus.remainingMs)}</span> focus left <span class="dot">·</span> <span class="day">${compact(day.remainingMs)}</span> day left</p><h1 id="daymark-title">Still want to spend it here?</h1>
    <p class="cost">${rule.visitCostMinutes} min on ${safeLabel} leaves <strong>${compact(afterMs)}</strong> of ${settings.interceptorMode === "day" ? "your day" : "focus"}.</p>
    <div class="actions"><button class="back" type="button">Go back</button><button class="continue" type="button" disabled>Continue to ${safeLabel} · <span>5</span></button><button class="pause" type="button">Pause focus for 1 hour</button></div>
  </main></div>`;
  document.documentElement.append(host);
  const previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  const pageBody = document.body;
  const bodyWasInert = pageBody?.inert ?? false;
  if (pageBody) pageBody.inert = true;

  let timer = 0;
  const onStorageChange = (changes: Record<string, chrome.storage.StorageChange>) => {
    const nextSettings = changes[KEYS.settings]?.newValue as Partial<Settings> | undefined;
    if (nextSettings?.pausedUntil && nextSettings.pausedUntil > Date.now()) {
      closeOverlay();
    }
  };
  chrome.storage.onChanged.addListener(onStorageChange);

  const continueButton = shadow.querySelector<HTMLButtonElement>(".continue")!;
  const counter = continueButton.querySelector("span")!;
  let seconds = 5;
  timer = window.setInterval(() => {
    seconds -= 1;
    counter.textContent = String(seconds);
    if (seconds <= 0) { window.clearInterval(timer); continueButton.disabled = false; continueButton.textContent = `Continue to ${rule.label}`; }
  }, 1000);
  const closeOverlay = () => {
    window.clearInterval(timer);
    chrome.storage.onChanged.removeListener(onStorageChange);
    if (pageBody) pageBody.inert = bodyWasInert;
    host.removeEventListener("keydown", onKeyDown);
    host.remove();
    if (previouslyFocused?.isConnected) previouslyFocused.focus();
  };
  const focusable = Array.from(shadow.querySelectorAll<HTMLButtonElement>("button"));
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Escape") { event.preventDefault(); goBack(); return; }
    if (event.key !== "Tab") return;
    const enabled = focusable.filter((element) => !element.disabled);
    if (!enabled.length) return;
    const current = shadow.activeElement;
    const index = enabled.indexOf(current as HTMLButtonElement);
    const next = event.shiftKey ? (index <= 0 ? enabled.at(-1)! : enabled[index - 1]) : (index < 0 || index === enabled.length - 1 ? enabled[0] : enabled[index + 1]);
    event.preventDefault();
    next.focus();
  };
  host.addEventListener("keydown", onKeyDown);
  shadow.querySelector<HTMLButtonElement>(".back")?.focus();
  const continueVisit = async () => {
    const stored = await chrome.storage.local.get(KEYS.intercepts);
    const current = (stored[KEYS.intercepts] as Record<string, number> | undefined) ?? {};
    await chrome.storage.local.set({ [KEYS.intercepts]: { ...current, [rule.id]: Date.now() } });
    closeOverlay();
  };
  function goBack() { closeOverlay(); history.length > 1 ? history.back() : location.assign("about:blank"); }
  shadow.querySelector(".back")?.addEventListener("click", goBack);
  continueButton.addEventListener("click", () => void continueVisit());
  shadow.querySelector(".pause")?.addEventListener("click", async () => {
    const timestamp = Date.now();
    const stored = await chrome.storage.local.get(KEYS.settings);
    const current = { ...DEFAULT_SETTINGS, ...(stored[KEYS.settings] as Partial<Settings> | undefined) };
    const key = dayKey(new Date(timestamp), current.focusStart);
    const baseOffset = current.focusPauseDayKey === key ? current.focusPauseOffsetMs : 0;
    const focusStart = windowState(new Date(timestamp), current.focusStart, current.focusEnd).start.getTime();
    const priorPause = current.focusPauseStartedAt
      ? Math.max(0, Math.min(timestamp, current.pausedUntil ?? timestamp) - Math.max(current.focusPauseStartedAt, focusStart))
      : 0;
    await chrome.storage.local.set({ [KEYS.settings]: { ...current, pausedUntil: timestamp + 60 * MINUTE, focusPauseStartedAt: timestamp, focusPauseOffsetMs: baseOffset + priorPause, focusPauseDayKey: key } });
    closeOverlay();
  });
}

void run();
