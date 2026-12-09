import { describe, expect, it } from "vitest";
import { formatDays, weekDays } from "@/lib/templates/days";

describe("formatDays", () => {
  it("lists initials Monday first", () => {
    expect(formatDays([5, 1, 3])).toBe("L · X · V");
  });

  it("puts Sunday last", () => {
    expect(formatDays([0, 6])).toBe("S · D");
  });

  it("says when there are no fixed days", () => {
    expect(formatDays([])).toBe("Sin días fijos");
  });

  it("covers every stored day once", () => {
    expect(weekDays.map((d) => d.value).sort()).toEqual([0, 1, 2, 3, 4, 5, 6]);
  });
});
