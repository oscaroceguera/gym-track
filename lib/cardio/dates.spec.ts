import { describe, expect, it } from "vitest";
import { performedAtFor, toDateInput } from "@/lib/cardio/dates";

// Local times, so the tests hold in any time zone.
const now = new Date(2026, 11, 9, 23, 30);

describe("toDateInput", () => {
  it("formats the local day with padding", () => {
    expect(toDateInput(new Date(2026, 0, 5, 0, 10))).toBe("2026-01-05");
  });
});

describe("performedAtFor", () => {
  it("uses now for today", () => {
    expect(performedAtFor("2026-12-09", { now })).toBe(now);
  });

  it("uses local noon for another day", () => {
    expect(performedAtFor("2026-12-08", { now })).toEqual(
      new Date(2026, 11, 8, 12),
    );
  });

  it("keeps the original time when the day didn't change", () => {
    const original = new Date(2026, 11, 7, 7, 15);
    expect(performedAtFor("2026-12-07", { now, original })).toBe(original);
  });

  it("moves an edited cardio to the new day at noon", () => {
    const original = new Date(2026, 11, 7, 7, 15);
    expect(performedAtFor("2026-12-06", { now, original })).toEqual(
      new Date(2026, 11, 6, 12),
    );
  });
});
