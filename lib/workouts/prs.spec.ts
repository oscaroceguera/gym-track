import { describe, expect, it } from "vitest";
import {
  detectPRs,
  estimatedOneRepMax,
  type PRCandidate,
} from "@/lib/workouts/prs";

let n = 0;
const set = (weightKg: number, reps: number, exerciseId = "bench") => ({
  id: `s${++n}`,
  exerciseId,
  weightKg,
  reps,
});
const prsOf = (sets: PRCandidate[]) =>
  sets.map((s) => detectPRs(sets).get(s.id) ?? null);

describe("estimatedOneRepMax", () => {
  it("is the weight for one rep", () => {
    expect(estimatedOneRepMax(100, 1)).toBe(100);
  });

  it("uses Epley for more reps", () => {
    expect(estimatedOneRepMax(100, 10)).toBeCloseTo(133.33, 2);
  });
});

describe("detectPRs", () => {
  it("never marks the first set", () => {
    expect(prsOf([set(100, 5)])).toEqual([null]);
  });

  it("marks more weight", () => {
    expect(prsOf([set(100, 5), set(105, 3)])).toEqual([null, "weight"]);
  });

  it("marks the same weight with more reps as an estimated 1RM PR", () => {
    expect(prsOf([set(100, 5), set(100, 6)])).toEqual([null, "e1rm"]);
  });

  it("does not mark ties", () => {
    expect(prsOf([set(100, 5), set(100, 5)])).toEqual([null, null]);
  });

  it("prefers weight when both are beaten", () => {
    expect(prsOf([set(100, 5), set(110, 8)])).toEqual([null, "weight"]);
  });

  it("allows PRs in a row", () => {
    expect(prsOf([set(100, 5), set(102.5, 5), set(105, 5)])).toEqual([
      null,
      "weight",
      "weight",
    ]);
  });

  it("does not mark a lighter set after a PR", () => {
    expect(prsOf([set(100, 5), set(110, 5), set(105, 5)])).toEqual([
      null,
      "weight",
      null,
    ]);
  });

  it("keeps exercises apart", () => {
    expect(
      prsOf([set(100, 5), set(60, 5, "squat"), set(80, 5, "squat")]),
    ).toEqual([null, null, "weight"]);
  });
});
