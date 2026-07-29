import { Bell, BellSlash, GearSix, LockSimple, Pause, Play, SlidersHorizontal } from "@phosphor-icons/react";
import { useState } from "react";
import type { Commitment, DaymarkSettings, SiteRule } from "../domain/state";
import { MESSAGE_TYPES } from "../domain/state";
import { formatCompact, formatMinutes, formatTarget, parseClock } from "../domain/time";
import { CommitmentList } from "./CommitmentList";
import { DualArc } from "./DualArc";
import { TimeReadout } from "./TimeReadout";
import { TimeFuse } from "./TimeFuse";

export type SurfaceData = {
  now: Date;
  settings: DaymarkSettings;
  commitments: Commitment[];
  focus: { remainingMs: number; elapsedPercent: number; end: Date };
  day: { remainingMs: number; elapsedPercent: number; end: Date };
  paused: boolean;
  pauseRemainingMs: number;
  toggleCommitment: (id: string) => void;
  updateCommitment: (id: string, text: string) => void;
  addCommitment: (text: string) => void;
  deleteCommitment: (id: string) => void;
  setPaused: (paused: boolean) => void;
};

type SharedProps = { data: SurfaceData };

function openSettings() {
  if (typeof chrome !== "undefined" && chrome.runtime?.openOptionsPage) void chrome.runtime.openOptionsPage();
  else location.assign("/options.html");
}

function BrandBar({ now, compact = false }: { now: Date; compact?: boolean }) {
  return (
    <header className={`brand-bar ${compact ? "brand-bar--compact" : ""}`}>
      <span className="brand-bar__name">DAYMARK</span>
      {!compact && <span className="brand-bar__date">{new Intl.DateTimeFormat(undefined, { weekday: "long", month: "long", day: "numeric" }).format(now)}</span>}
      <button className="icon-button brand-bar__settings" type="button" aria-label="Open settings" onClick={openSettings}><GearSix aria-hidden="true" /></button>
    </header>
  );
}

function Tasks({ data, compact = false }: SharedProps & { compact?: boolean }) {
  return <CommitmentList commitments={data.commitments} onToggle={data.toggleCommitment} onEdit={data.updateCommitment} onAdd={data.addCommitment} onDelete={data.deleteCommitment} compact={compact} />;
}

export function NewTabSurface({ data }: SharedProps) {
  return (
    <main className="new-tab surface">
      <BrandBar now={data.now} />
      <div className="new-tab__content">
        <div className="new-tab__readouts">
          <TimeReadout kind="focus" remainingMs={data.focus.remainingMs} target={data.focus.end} />
          <div className="new-tab__separator" />
          <TimeReadout kind="day" remainingMs={data.day.remainingMs} target={data.day.end} />
        </div>
        <DualArc focusElapsed={data.focus.elapsedPercent} dayElapsed={data.day.elapsedPercent} focusEndLabel={formatTarget(data.focus.end)} dayEndLabel={formatTarget(data.day.end)} />
        <div className="new-tab__commitments"><Tasks data={data} /></div>
      </div>
    </main>
  );
}

export function PopupSurface({ data, framed = false }: SharedProps & { framed?: boolean }) {
  return (
    <main className={`popup surface ${framed ? "popup--framed" : ""}`}>
      <BrandBar now={data.now} compact />
      <div className="popup__readout">
        <TimeReadout kind="focus" remainingMs={data.focus.remainingMs} target={data.focus.end} size="popup" />
        <TimeFuse kind="focus" elapsedPercent={data.focus.elapsedPercent} remainingMs={data.focus.remainingMs} />
      </div>
      <div className="popup__readout popup__readout--day">
        <TimeReadout kind="day" remainingMs={data.day.remainingMs} target={data.day.end} size="compact" />
        <TimeFuse kind="day" elapsedPercent={data.day.elapsedPercent} remainingMs={data.day.remainingMs} />
      </div>
      <Tasks data={data} compact />
      <footer className="popup__footer">
        <button className={data.paused ? "is-paused" : ""} type="button" aria-label={data.paused ? "Resume focus timer" : "Pause focus timer for one hour"} aria-pressed={data.paused} onClick={() => data.setPaused(!data.paused)}>{data.paused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}{data.paused ? `Resume focus · ${formatCompact(data.pauseRemainingMs)}` : "Pause focus"}</button>
        <button type="button" onClick={openSettings}><SlidersHorizontal aria-hidden="true" />Settings</button>
      </footer>
    </main>
  );
}

type InterceptorProps = SharedProps & {
  framed?: boolean;
  secondsLeft?: number;
  siteName?: string;
  visitCostMinutes?: number;
  onBack?: () => void;
  onContinue?: () => void;
};

export function InterceptorSurface({ data, framed = false, secondsLeft = 3, siteName = "YouTube", visitCostMinutes = 30, onBack, onContinue }: InterceptorProps) {
  const locked = secondsLeft > 0;
  const remainingAfterVisit = Math.max(0, data.focus.remainingMs - visitCostMinutes * 60_000);
  return (
    <main className={`interceptor surface ${framed ? "interceptor--framed" : ""}`}>
      <DualArc focusElapsed={data.focus.elapsedPercent} dayElapsed={data.day.elapsedPercent} compact />
      <p className="interceptor__context"><strong>{formatCompact(data.focus.remainingMs)}</strong> focus left <span>·</span> <b>{formatCompact(data.day.remainingMs)}</b> day left</p>
      <h1>Still want to spend it here?</h1>
      <p className="interceptor__cost">{visitCostMinutes} min on {siteName} leaves <strong>{formatCompact(remainingAfterVisit)}</strong> of focus.</p>
      <div className="interceptor__actions">
        <button className="button button--primary" type="button" onClick={onBack}>Go back</button>
        <button className="button button--ghost" type="button" disabled={locked} onClick={onContinue}>{locked && <LockSimple aria-hidden="true" />}Continue to {siteName}{locked ? ` · ${secondsLeft}` : ""}</button>
      </div>
    </main>
  );
}

export function PreviewBoard({ data }: SharedProps) {
  return <main className="preview-board"><section className="preview-board__hero"><NewTabSurface data={data} /></section><aside className="preview-board__rail"><PopupSurface data={data} framed /><InterceptorSurface data={data} framed /></aside></main>;
}

type OptionsProps = {
  settings: DaymarkSettings;
  siteRules: SiteRule[];
  onChange: (next: DaymarkSettings) => void;
  onRuleChange: (id: string, patch: Partial<SiteRule>) => Promise<boolean>;
};

function durationLabel(start: string, end: string) {
  const minutes = (parseClock(end as DaymarkSettings["dayEnd"]) - parseClock(start as DaymarkSettings["dayStart"]) + 1440) % 1440 || 1440;
  return formatMinutes(minutes);
}

export function OptionsSurface({ settings, siteRules, onChange, onRuleChange }: OptionsProps) {
  const [ruleError, setRuleError] = useState("");
  const dayFields: Array<["dayStart" | "dayEnd", string]> = [["dayStart", "Starts"], ["dayEnd", "Ends"]];
  const workFields: Array<["focusStart" | "focusEnd", string]> = [["focusStart", "Starts"], ["focusEnd", "Ends"]];
  const changeClock = (key: "dayStart" | "dayEnd" | "focusStart" | "focusEnd", value: string) => {
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) return;
    onChange({ ...settings, [key]: value as DaymarkSettings[typeof key] });
  };
  const toggleBeacon = async () => {
    const enabling = !settings.beaconEnabled;
    if (enabling && typeof chrome !== "undefined" && chrome.permissions?.request) {
      const granted = await chrome.permissions.request({ origins: ["<all_urls>"] });
      if (!granted) return;
    }
    onChange({ ...settings, beaconEnabled: enabling });
    if (typeof chrome !== "undefined" && chrome.runtime?.sendMessage) void chrome.runtime.sendMessage({ type: MESSAGE_TYPES.syncBeacon });
  };
  const changeRule = async (id: string, patch: Partial<SiteRule>) => {
    setRuleError("");
    try {
      if (!await onRuleChange(id, patch)) setRuleError("Change not saved. Grant website access and try again.");
    } catch {
      setRuleError("Change not saved. Try again.");
    }
  };
  return (
    <main className="options surface">
      <header><span>DAYMARK</span><h1>Shape your day.</h1><p>Your schedule stays on this device.</p></header>
      <section className="option-section">
        <div className="option-section__heading"><div><h2>Time windows</h2><p>Set your day, then optionally add a work timer.</p></div><div className="duration-chips"><span>{durationLabel(settings.dayStart, settings.dayEnd)} day</span>{settings.workTimerEnabled && <span>{durationLabel(settings.focusStart, settings.focusEnd)} work</span>}</div></div>
        <div className="time-grid">
          {dayFields.map(([key, label]) => <label key={key}><span>Day {label.toLowerCase()}</span><input type="time" value={settings[key]} onInput={(event) => changeClock(key, event.currentTarget.value)} /></label>)}
        </div>
        <div className="work-timer-control"><div><strong>Work timer</strong><small>Add a second live rail for your work window.</small></div><button className={`switch ${settings.workTimerEnabled ? "switch--on" : ""}`} aria-label="Toggle work timer" aria-pressed={settings.workTimerEnabled} type="button" onClick={() => onChange({ ...settings, workTimerEnabled: !settings.workTimerEnabled })}><i /></button></div>
        {settings.workTimerEnabled && <div className="time-grid time-grid--work">{workFields.map(([key, label]) => <label key={key}><span>Work {label.toLowerCase()}</span><input type="time" value={settings[key]} onInput={(event) => changeClock(key, event.currentTarget.value)} /></label>)}</div>}
      </section>
      <section className="option-section">
        <div className="option-section__heading"><div><h2>Chrono Spine</h2><p>See day-left, optional work time and wasted time without opening Daymark.</p></div><button className={`switch ${settings.beaconEnabled ? "switch--on" : ""}`} aria-label={`${settings.beaconEnabled ? "Disable" : "Enable"} Chrono Spine on websites`} aria-pressed={settings.beaconEnabled} type="button" onClick={() => void toggleBeacon()}><i /></button></div>
        <div className="chrono-explainer"><i /><span><strong>Website access stays local</strong><small>Enabling this lets Daymark draw the edge rail and count focused seconds by website domain. Schedules, domains and time totals stay in Chrome storage and are never transmitted or sold.</small></span></div>
      </section>
      <section className="option-section">
        <div className="option-section__heading"><div><h2>Procrastination interceptor</h2><p>Briefly reveals the cost before a distracting site opens.</p></div><button className={`switch ${settings.interceptorEnabled ? "switch--on" : ""}`} aria-label={`${settings.interceptorEnabled ? "Disable" : "Enable"} procrastination interceptor`} aria-pressed={settings.interceptorEnabled} type="button" onClick={() => onChange({ ...settings, interceptorEnabled: !settings.interceptorEnabled })}><i /></button></div>
        <label className="option-row"><span><strong>Protect during</strong><small>Choose when rules should appear.</small></span><select value={settings.interceptorMode} onChange={(event) => onChange({ ...settings, interceptorMode: event.target.value as DaymarkSettings["interceptorMode"] })}><option value="focus">Focus window</option><option value="day">Whole day</option><option value="always">Always</option></select></label>
        <div className="site-rules">
          {siteRules.map((rule) => <div className="site-rule" key={rule.id}><div><strong>{rule.label}</strong><small>{rule.enabled ? "Protected" : "Off"}</small></div><label><span>Cost</span><select aria-label={`${rule.label} visit cost`} value={rule.visitCostMinutes} onChange={(event) => void changeRule(rule.id, { visitCostMinutes: Number(event.target.value) })}><option value="15">15m</option><option value="30">30m</option><option value="60">1h</option></select></label><label><span>Cooldown</span><select aria-label={`${rule.label} cooldown`} value={rule.cooldownMinutes} onChange={(event) => void changeRule(rule.id, { cooldownMinutes: Number(event.target.value) })}><option value="5">5m</option><option value="20">20m</option><option value="60">1h</option></select></label><button className={`switch ${rule.enabled ? "switch--on" : ""}`} aria-label={`${rule.enabled ? "Disable" : "Enable"} ${rule.label}`} aria-pressed={rule.enabled} type="button" onClick={() => void changeRule(rule.id, { enabled: !rule.enabled })}><i /></button></div>)}
        </div>
        {ruleError && <p className="option-error" role="status">{ruleError}</p>}
      </section>
      <section className="option-section option-section--last">
        <div className="option-section__heading"><div><h2>Hourly pulse</h2><p>Badge stays current. Alerts arrive at 2h and 1h left.</p></div><button className={`switch ${settings.notificationsEnabled ? "switch--on" : ""}`} aria-label="Toggle notifications" aria-pressed={settings.notificationsEnabled} type="button" onClick={() => onChange({ ...settings, notificationsEnabled: !settings.notificationsEnabled })}>{settings.notificationsEnabled ? <Bell aria-hidden="true" /> : <BellSlash aria-hidden="true" />}<i /></button></div>
      </section>
    </main>
  );
}
