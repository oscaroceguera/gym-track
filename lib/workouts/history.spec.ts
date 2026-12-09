import { describe, expect, it } from "vitest";
import { mergeHistory } from "@/lib/workouts/history";

const day = (d: number, kind: string) => ({
  kind,
  date: new Date(2026, 11, d),
});
const workouts = [day(9, "w"), day(6, "w"), day(2, "w")];
const cardio = [day(8, "c"), day(5, "c")];
const dates = (items: { date: Date }[]) => items.map((i) => i.date.getDate());

describe("mergeHistory", () => {
  it("merges newest first and cuts the page", () => {
    const { items, hasMore } = mergeHistory(workouts, cardio, 1, 3);
    expect(dates(items)).toEqual([9, 8, 6]);
    expect(hasMore).toBe(true);
  });

  it("returns the last page without more", () => {
    const { items, hasMore } = mergeHistory(workouts, cardio, 2, 3);
    expect(dates(items)).toEqual([5, 2]);
    expect(hasMore).toBe(false);
  });

  it("is empty past the end", () => {
    expect(mergeHistory([], [], 1, 20)).toEqual({ items: [], hasMore: false });
  });
});
