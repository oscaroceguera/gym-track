import { describe, expect, it } from "vitest";
import { templateInput } from "@/lib/templates/schema";

const id = (n: number) =>
  `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const valid = {
  name: "  Pierna   A ",
  daysOfWeek: ["4", "1"],
  exerciseIds: [id(1), id(2)],
};

const fails = (patch: Partial<Record<keyof typeof valid, unknown>>) =>
  !templateInput.safeParse({ ...valid, ...patch }).success;

describe("templateInput", () => {
  it("cleans the name and sorts the days", () => {
    expect(templateInput.parse(valid)).toEqual({
      name: "Pierna A",
      daysOfWeek: [1, 4],
      exerciseIds: [id(1), id(2)],
    });
  });

  it("allows no fixed days", () => {
    expect(fails({ daysOfWeek: [] })).toBe(false);
  });

  it.each(["P", "x".repeat(61)])("rejects the name %j", (name) => {
    expect(fails({ name })).toBe(true);
  });

  it.each([[["7"]], [["-1"]], [["2", "2"]], [["1.5"]]])(
    "rejects the days %j",
    (daysOfWeek) => {
      expect(fails({ daysOfWeek })).toBe(true);
    },
  );

  it("rejects empty, too long, repeated or invalid exercise lists", () => {
    expect(fails({ exerciseIds: [] })).toBe(true);
    expect(
      fails({ exerciseIds: Array.from({ length: 31 }, (_, i) => id(i)) }),
    ).toBe(true);
    expect(fails({ exerciseIds: [id(1), id(1)] })).toBe(true);
    expect(fails({ exerciseIds: ["nope"] })).toBe(true);
  });

  it("accepts 30 exercises", () => {
    expect(
      fails({ exerciseIds: Array.from({ length: 30 }, (_, i) => id(i)) }),
    ).toBe(false);
  });
});
