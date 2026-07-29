export type ClockTime = `${number}:${number}`;

export type WindowState = {
  active: boolean;
  complete: boolean;
  remainingMs: number;
  elapsedPercent: number;
  start: Date;
  end: Date;
};

const MINUTE = 60_000;

export function parseClock(value: ClockTime): number {
  const [hours, minutes] = value.split(":").map(Number);
  if (
    !Number.isInteger(hours) ||
    !Number.isInteger(minutes) ||
    hours < 0 ||
    hours > 23 ||
    minutes < 0 ||
    minutes > 59
  ) {
    throw new Error(`Invalid clock time: ${value}`);
  }
  return hours * 60 + minutes;
}

function atLocalMinute(base: Date, minuteOfDay: number): Date {
  const next = new Date(base);
  next.setHours(Math.floor(minuteOfDay / 60), minuteOfDay % 60, 0, 0);
  return next;
}

function endFor(start: Date, endMinute: number): Date {
  const end = atLocalMinute(start, endMinute);
  if (end <= start) end.setDate(end.getDate() + 1);
  return end;
}

export function getWindowState(now: Date, startTime: ClockTime, endTime: ClockTime): WindowState {
  const startMinute = parseClock(startTime);
  const endMinute = parseClock(endTime);
  const crossesMidnight = endMinute < startMinute;

  let start = atLocalMinute(now, startMinute);
  let end = endFor(start, endMinute);

  if (now < start) {
    const previousStart = new Date(start);
    previousStart.setDate(previousStart.getDate() - 1);
    const previousEnd = endFor(previousStart, endMinute);
    if (now < previousEnd || crossesMidnight) {
      start = previousStart;
      end = previousEnd;
    }
  }

  const active = now >= start && now < end;
  const complete = now >= end;
  const total = end.getTime() - start.getTime();
  const elapsed = Math.max(0, Math.min(total, now.getTime() - start.getTime()));

  return {
    active,
    complete,
    remainingMs: active ? Math.max(0, end.getTime() - now.getTime()) : 0,
    elapsedPercent: total > 0 ? (elapsed / total) * 100 : 0,
    start,
    end,
  };
}

export function formatDuration(milliseconds: number): string {
  const totalSeconds = Math.max(0, Math.floor(milliseconds / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return [hours, minutes, seconds].map((value) => String(value).padStart(2, "0")).join(":");
}

export function formatCompact(milliseconds: number): string {
  const totalMinutes = Math.max(0, Math.floor(milliseconds / MINUTE));
  return `${Math.floor(totalMinutes / 60)}h ${totalMinutes % 60}m`;
}

export function formatTarget(date: Date): string {
  return new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).format(date);
}

export function getDayKey(now: Date, dayStart: ClockTime): string {
  const boundary = atLocalMinute(now, parseClock(dayStart));
  if (now < boundary) boundary.setDate(boundary.getDate() - 1);
  return `${boundary.getFullYear()}-${String(boundary.getMonth() + 1).padStart(2, "0")}-${String(boundary.getDate()).padStart(2, "0")}`;
}

export function formatMinutes(minutes: number): string {
  const safe = Math.max(0, Math.round(minutes));
  const hours = Math.floor(safe / 60);
  const remainder = safe % 60;
  if (!hours) return `${remainder}m`;
  if (!remainder) return `${hours}h`;
  return `${hours}h ${remainder}m`;
}
