import { describe, expect, it } from "vitest";
import { MuscleGroup, muscleGroupLabels } from "@/lib/exercises/muscle-groups";
import { exerciseInput } from "@/lib/exercises/schema";

describe("exerciseInput", () => {
  it("accepts a valid exercise and cleans its spaces", () => {
    expect(
      exerciseInput.parse({ name: "  Hip   thrust ", muscleGroup: "GLUTES" }),
    ).toEqual({ name: "Hip thrust", muscleGroup: "GLUTES" });
  });

  it.each(["a", "   ", "x".repeat(61)])("rejects the name %j", (name) => {
    expect(
      exerciseInput.safeParse({ name, muscleGroup: "CHEST" }).success,
    ).toBe(false);
  });

  it("accepts 60 characters", () => {
    expect(
      exerciseInput.safeParse({ name: "x".repeat(60), muscleGroup: "CHEST" })
        .success,
    ).toBe(true);
  });

  it("rejects a muscle group outside the enum", () => {
    expect(
      exerciseInput.safeParse({ name: "Curl", muscleGroup: "NECK" }).success,
    ).toBe(false);
  });
});

describe("muscleGroupLabels", () => {
  it("has a Spanish label for every muscle group", () => {
    for (const group of Object.values(MuscleGroup)) {
      expect(muscleGroupLabels[group]).toBeTruthy();
    }
  });
});
