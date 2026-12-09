import { describe, expect, it } from "vitest";
import { prefillSet, type SetValues } from "@/lib/workouts/prefill";

const set = (weightKg: number, reps: number, extra = {}): SetValues => ({
  weightKg,
  reps,
  rpe: null,
  rir: null,
  ...extra,
});

describe("prefillSet", () => {
  it("uses the last set of this workout", () => {
    expect(
      prefillSet([set(60, 8), set(65, 6, { rpe: 9 })], set(50, 10)),
    ).toEqual(set(65, 6, { rpe: 9 }));
  });

  it("falls back to the first set of the last finished workout", () => {
    expect(prefillSet([], set(50, 10, { rir: 2 }))).toEqual(
      set(50, 10, { rir: 2 }),
    );
  });

  it("is empty without history", () => {
    expect(prefillSet([], null)).toBeNull();
  });

  it("never copies notes", () => {
    const withNotes = { ...set(60, 8), notes: "lento" };
    expect(prefillSet([withNotes], null)).not.toHaveProperty("notes");
  });
});
