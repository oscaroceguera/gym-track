import { describe, expect, it } from "vitest";
import { weightInput } from "@/lib/weight/schema";

const now = () => Date.UTC(2026, 11, 9, 15);
const parse = (weightKg: unknown) =>
  weightInput(now).safeParse({ day: "2026-12-09", weightKg });

describe("weightInput", () => {
  it("accepts a weight and rounds it to 2 decimals", () => {
    expect(parse("72.5").data).toEqual({ day: "2026-12-09", weightKg: 72.5 });
    expect(parse("72.456").data?.weightKg).toBe(72.46);
  });

  it("rejects empty, out of range and text", () => {
    for (const value of ["", "19.9", "400.1", "abc", null]) {
      expect(parse(value).error?.issues[0].message).toBe(
        "Escribe un peso válido.",
      );
    }
  });
});
