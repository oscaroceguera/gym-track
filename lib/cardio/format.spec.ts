import { describe, expect, it } from "vitest";
import { formatCardio, formatPace } from "@/lib/cardio/format";

describe("formatPace", () => {
  it("gives pace per km for running and walking", () => {
    expect(formatPace("RUN", 30 * 60, 5)).toBe("6:00 /km");
    expect(formatPace("WALK", 50 * 60, 5)).toBe("10:00 /km");
  });

  it("gives speed for the bike", () => {
    expect(formatPace("BIKE", 60 * 60, 30)).toBe("30.0 km/h");
  });

  it("gives pace per 500 m for rowing and per 100 m for swimming", () => {
    expect(formatPace("ROW", 8 * 60, 2)).toBe("2:00 /500 m");
    expect(formatPace("SWIM", 30 * 60, 1.5)).toBe("2:00 /100 m");
  });

  it("is null without distance or for types without pace", () => {
    expect(formatPace("RUN", 1800, null)).toBeNull();
    expect(formatPace("ELLIPTICAL", 1800, 5)).toBeNull();
  });

  it("rounds seconds without showing x:60", () => {
    // 359.9 s/km rounds to 6:00, not 5:60.
    expect(formatPace("RUN", 3599, 10)).toBe("6:00 /km");
  });
});

describe("formatCardio", () => {
  it("joins every part", () => {
    expect(
      formatCardio({
        type: "RUN",
        durationSec: 1800,
        distanceKm: 5,
        calories: 300,
      }),
    ).toBe("Correr · 30 min · 5 km · 6:00 /km · 300 kcal");
  });

  it("leaves out what is missing", () => {
    expect(
      formatCardio({
        type: "STAIRS",
        durationSec: 1200,
        distanceKm: null,
        calories: null,
      }),
    ).toBe("Escaladora · 20 min");
  });
});
