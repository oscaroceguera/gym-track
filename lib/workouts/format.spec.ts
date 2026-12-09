import { describe, expect, it } from "vitest";
import { formatSet } from "@/lib/workouts/format";

describe("formatSet", () => {
  it("shows weight and reps", () => {
    expect(formatSet({ weightKg: 60, reps: 8, rpe: null, rir: null })).toBe(
      "60 kg × 8",
    );
  });

  it("adds RPE and RIR when given", () => {
    expect(formatSet({ weightKg: 62.5, reps: 5, rpe: 8, rir: null })).toBe(
      "62.5 kg × 5 · RPE 8",
    );
    expect(formatSet({ weightKg: 40, reps: 12, rpe: null, rir: 2 })).toBe(
      "40 kg × 12 · RIR 2",
    );
  });
});
