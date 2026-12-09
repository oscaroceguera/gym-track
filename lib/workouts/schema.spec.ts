import { describe, expect, it } from "vitest";
import { setInput } from "@/lib/workouts/schema";

const id = (n: number) =>
  `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const valid = {
  id: id(1),
  sessionId: id(2),
  exerciseId: id(3),
  weightKg: "62.5",
  reps: "8",
  rpe: "",
  rir: "",
  notes: "",
};

const fails = (patch: Partial<Record<keyof typeof valid, unknown>>) =>
  !setInput.safeParse({ ...valid, ...patch }).success;

describe("setInput", () => {
  it("parses form strings and drops empty optional fields", () => {
    expect(setInput.parse(valid)).toEqual({
      id: id(1),
      sessionId: id(2),
      exerciseId: id(3),
      weightKg: 62.5,
      reps: 8,
    });
  });

  it("keeps RPE, RIR and trimmed notes", () => {
    expect(
      setInput.parse({ ...valid, rpe: "8.5", rir: "2", notes: "  lento " }),
    ).toMatchObject({ rpe: 8.5, rir: 2, notes: "lento" });
  });

  it("turns blank notes into undefined", () => {
    expect(setInput.parse({ ...valid, notes: "   " }).notes).toBeUndefined();
  });

  it("allows 0 kg and the limits", () => {
    expect(fails({ weightKg: "0" })).toBe(false);
    expect(fails({ weightKg: "9999.99", reps: "999" })).toBe(false);
  });

  it.each(["0", "1000", "8.5", ""])("rejects the reps %j", (reps) => {
    expect(fails({ reps })).toBe(true);
  });

  it.each(["-1", "10000", "abc"])("rejects the weight %j", (weightKg) => {
    expect(fails({ weightKg })).toBe(true);
  });

  it.each(["0.5", "10.5", "7.3"])("rejects the RPE %j", (rpe) => {
    expect(fails({ rpe })).toBe(true);
  });

  it.each(["-1", "11", "1.5"])("rejects the RIR %j", (rir) => {
    expect(fails({ rir })).toBe(true);
  });

  it("rejects 201-character notes and non-UUID ids", () => {
    expect(fails({ notes: "x".repeat(201) })).toBe(true);
    expect(fails({ id: "nope" })).toBe(true);
    expect(fails({ sessionId: "nope" })).toBe(true);
    expect(fails({ exerciseId: "nope" })).toBe(true);
  });
});
