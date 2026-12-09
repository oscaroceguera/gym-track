import { describe, expect, it } from "vitest";
import { formatDuration } from "@/lib/workouts/duration";

const start = new Date("2026-12-09T10:00:00Z");
const after = (minutes: number) => new Date(start.getTime() + minutes * 60_000);

describe("formatDuration", () => {
  it.each([
    [45, "45 min"],
    [65, "1 h 05 min"],
    [120, "2 h"],
    [0.2, "1 min"],
  ])("%s minutes → %s", (minutes, text) => {
    expect(formatDuration(start, after(minutes))).toBe(text);
  });
});
