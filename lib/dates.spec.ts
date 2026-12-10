import { describe, expect, it } from "vitest";
import {
  dateToDay,
  dayInput,
  dayToDate,
  formatDay,
  toDateInput,
} from "@/lib/dates";

describe("toDateInput", () => {
  it("formats the local day with padding", () => {
    expect(toDateInput(new Date(2026, 0, 5, 0, 10))).toBe("2026-01-05");
  });
});

describe("dayToDate / dateToDay", () => {
  it("round-trips a day through midnight UTC", () => {
    const date = dayToDate("2026-12-09");
    expect(date.toISOString()).toBe("2026-12-09T00:00:00.000Z");
    expect(dateToDay(date)).toBe("2026-12-09");
  });
});

describe("formatDay", () => {
  it("formats in UTC, so the day never shifts", () => {
    expect(formatDay("2026-12-09")).toBe("mié 9 de dic");
    expect(formatDay("2026-12-09", { weekday: false })).toBe("9 dic");
  });
});

describe("dayInput", () => {
  const now = () => Date.UTC(2026, 11, 9, 15);
  const parse = (day: unknown) => dayInput(now).safeParse(day);

  it("accepts today, tomorrow (time zone margin) and a year back", () => {
    expect(parse("2026-12-09").success).toBe(true);
    expect(parse("2026-12-10").success).toBe(true);
    expect(parse("2025-12-09").success).toBe(true);
  });

  it("rejects bad formats and impossible days", () => {
    for (const day of ["", "9/12/2026", "2026-2-1", "2026-02-30", undefined]) {
      expect(parse(day).success).toBe(false);
    }
  });

  it("rejects the future and more than a year back", () => {
    expect(parse("2026-12-11").error?.issues[0].message).toBe(
      "La fecha no puede ser futura.",
    );
    expect(parse("2025-12-07").error?.issues[0].message).toBe(
      "Usa una fecha del último año.",
    );
  });
});
