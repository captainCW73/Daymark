import { describe, expect, it } from "vitest";
import { formatDuration, getDayKey, getWindowState, parseClock } from "./time";

describe("time model", () => {
  it("parses valid local clock times", () => {
    expect(parseClock("17:30")).toBe(1050);
  });

  it("calculates an active same-day window", () => {
    const state = getWindowState(new Date(2026, 6, 28, 15, 0), "09:00", "17:00");
    expect(state.active).toBe(true);
    expect(formatDuration(state.remainingMs)).toBe("02:00:00");
    expect(state.elapsedPercent).toBe(75);
  });

  it("handles a window crossing midnight", () => {
    const state = getWindowState(new Date(2026, 6, 29, 1, 0), "19:00", "02:00");
    expect(state.active).toBe(true);
    expect(formatDuration(state.remainingMs)).toBe("01:00:00");
  });

  it("keeps an overnight window complete after it ends", () => {
    const state = getWindowState(new Date(2026, 6, 29, 3, 0), "19:00", "02:00");
    expect(state.complete).toBe(true);
    expect(state.elapsedPercent).toBe(100);
  });

  it("never renders a negative countdown after the window", () => {
    const state = getWindowState(new Date(2026, 6, 28, 23, 0), "07:00", "22:00");
    expect(state.complete).toBe(true);
    expect(state.remainingMs).toBe(0);
  });

  it("resets the task day at the configured day start", () => {
    expect(getDayKey(new Date(2026, 6, 28, 6, 59), "07:00")).toBe("2026-07-27");
    expect(getDayKey(new Date(2026, 6, 28, 7, 0), "07:00")).toBe("2026-07-28");
  });
});
