import { describe, expect, it } from "vitest";
import { nutritionInput } from "@/lib/nutrition/schema";

const now = () => Date.UTC(2026, 11, 9, 15);
const parse = (fields: Record<string, unknown>) =>
  nutritionInput(now).safeParse({
    day: "2026-12-09",
    calories: "2200",
    proteinG: "150",
    carbsG: "",
    fatG: "",
    ...fields,
  });

describe("nutritionInput", () => {
  it("accepts calories and protein, with empty optionals as undefined", () => {
    expect(parse({}).data).toEqual({
      day: "2026-12-09",
      calories: 2200,
      proteinG: 150,
      carbsG: undefined,
      fatG: undefined,
    });
  });

  it("accepts every field", () => {
    expect(parse({ carbsG: "250", fatG: "70" }).data).toMatchObject({
      carbsG: 250,
      fatG: 70,
    });
  });

  it("accepts zero", () => {
    expect(parse({ calories: "0", proteinG: "0" }).success).toBe(true);
  });

  it("requires calories and protein (empty is not 0)", () => {
    const fieldErrors = parse({ calories: "", proteinG: "" }).error?.issues.map(
      (issue) => issue.path[0],
    );
    expect(fieldErrors).toEqual(["calories", "proteinG"]);
  });

  it("rejects decimals, negatives and values over the max", () => {
    for (const fields of [
      { calories: "2200.5" },
      { proteinG: "-1" },
      { calories: "20001" },
      { proteinG: "1001" },
      { carbsG: "2001" },
      { fatG: "1001" },
    ]) {
      expect(parse(fields).success).toBe(false);
    }
  });
});
