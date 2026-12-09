import { describe, expect, it } from "vitest";
import { step } from "@/lib/workouts/stepper";

const limits = { min: 0, max: 100 };

describe("step", () => {
  it("adds and subtracts", () => {
    expect(step(57.5, 2.5, limits)).toBe(60);
    expect(step(60, -2.5, limits)).toBe(57.5);
  });

  it("does not drift with decimals", () => {
    expect(step(0.1, 0.2, limits)).toBe(0.3);
  });

  it("stays within the limits", () => {
    expect(step(1, -2.5, limits)).toBe(0);
    expect(step(99, 2.5, limits)).toBe(100);
  });
});
