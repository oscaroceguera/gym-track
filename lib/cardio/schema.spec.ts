import { describe, expect, it } from "vitest";
import { cardioInput } from "@/lib/cardio/schema";

const NOW = Date.parse("2026-12-09T18:00:00Z");
const schema = cardioInput(() => NOW);
const id = (n: number) =>
  `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const minimal = {
  id: id(9),
  sessionId: "",
  type: "RUN",
  durationSec: "30",
  distanceKm: "",
  calories: "",
  performedAt: "",
};

const fails = (patch: Partial<Record<keyof typeof minimal, unknown>>) =>
  !schema.safeParse({ ...minimal, ...patch }).success;

describe("cardioInput", () => {
  it("accepts type and minutes, converting minutes to seconds", () => {
    expect(schema.parse(minimal)).toEqual({
      id: id(9),
      type: "RUN",
      durationSec: 1800,
    });
  });

  it("accepts every field", () => {
    expect(
      schema.parse({
        id: id(1),
        sessionId: id(2),
        type: "BIKE",
        durationSec: "60",
        distanceKm: "30.456",
        calories: "500",
        performedAt: "2026-12-08T12:00:00.000-06:00",
      }),
    ).toEqual({
      id: id(1),
      sessionId: id(2),
      type: "BIKE",
      durationSec: 3600,
      distanceKm: 30.46,
      calories: 500,
      performedAt: new Date("2026-12-08T18:00:00Z"),
    });
  });

  it.each(["", "JOG"])("rejects the type %j", (type) => {
    expect(fails({ type })).toBe(true);
  });

  it.each(["", "0", "1441", "12.5"])(
    "rejects the minutes %j",
    (durationSec) => {
      expect(fails({ durationSec })).toBe(true);
    },
  );

  it.each(["0", "1000", "abc"])("rejects the distance %j", (distanceKm) => {
    expect(fails({ distanceKm })).toBe(true);
  });

  it.each(["0", "10000", "1.5"])("rejects the calories %j", (calories) => {
    expect(fails({ calories })).toBe(true);
  });

  it("allows a small clock skew but no future date", () => {
    expect(fails({ performedAt: "2026-12-09T18:04:00Z" })).toBe(false);
    expect(fails({ performedAt: "2026-12-09T18:10:00Z" })).toBe(true);
  });

  it("rejects dates older than a year and invalid dates", () => {
    expect(fails({ performedAt: "2025-12-01T12:00:00Z" })).toBe(true);
    expect(fails({ performedAt: "ayer" })).toBe(true);
  });

  it("rejects non-UUID ids", () => {
    expect(fails({ id: "nope" })).toBe(true);
    expect(fails({ id: "" })).toBe(true);
    expect(fails({ sessionId: "nope" })).toBe(true);
  });
});
