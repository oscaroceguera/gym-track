import { describe, expect, it } from "vitest";
import { toWeightSeries } from "@/lib/weight/series";

describe("toWeightSeries", () => {
  it("sorts by date ascending and labels each point", () => {
    expect(
      toWeightSeries([
        { day: "2026-12-09", weightKg: 80 },
        { day: "2026-11-30", weightKg: 81.5 },
      ]),
    ).toEqual([
      { day: "2026-11-30", label: "30 nov", weightKg: 81.5 },
      { day: "2026-12-09", label: "9 dic", weightKg: 80 },
    ]);
  });

  it("returns an empty series for no entries", () => {
    expect(toWeightSeries([])).toEqual([]);
  });
});
