import { describe, expect, it } from "vitest";
import {
  cardioRows,
  nutritionRows,
  setRows,
  weightRows,
  type ExportData,
} from "@/lib/export/rows";

const set = (
  exercise: string,
  number: number,
  weightKg: number,
  extra = {},
) => ({
  exercise,
  number,
  muscleGroup: "CHEST" as const,
  weightKg,
  reps: 8,
  rpe: null,
  rir: null,
  notes: null,
  createdAt: "2026-12-01T10:00:00.000Z",
  ...extra,
});

const data: ExportData = {
  version: 1,
  exportedAt: "2026-12-09T00:00:00.000Z",
  user: { email: "a@b.c" },
  exercises: [],
  templates: [],
  sessions: [
    {
      startedAt: "2026-12-01T09:30:00.000Z",
      endedAt: null,
      notes: null,
      template: null,
      exercises: ["Press banca", "Aperturas"],
      sets: [
        set("Press banca", 1, 60),
        set("Press banca", 2, 62.5, { rpe: 8.5, rir: 1, notes: "bien" }),
        set("Aperturas", 1, 12),
      ],
    },
    {
      startedAt: "2026-12-03T09:30:00.000Z",
      endedAt: null,
      notes: null,
      template: null,
      exercises: ["Press banca"],
      sets: [set("Press banca", 1, 65)],
    },
  ],
  cardio: [
    {
      type: "RUN",
      durationSec: 1810,
      distanceKm: 5.2,
      calories: null,
      performedAt: "2026-12-02T07:00:00.000Z",
    },
  ],
  weight: [{ date: "2026-12-01", weightKg: 80.4 }],
  nutrition: [
    {
      date: "2026-12-01",
      calories: 2400,
      proteinG: 160,
      carbsG: null,
      fatG: 70,
    },
  ],
};

describe("setRows", () => {
  it("keeps the export order and set numbers and leaves optionals empty", () => {
    const { headers, rows } = setRows(data);
    expect(headers[0]).toBe("Fecha");
    expect(rows).toEqual([
      [
        "2026-12-01T09:30:00.000Z",
        "Press banca",
        "Pecho",
        1,
        60,
        8,
        null,
        null,
        null,
      ],
      [
        "2026-12-01T09:30:00.000Z",
        "Press banca",
        "Pecho",
        2,
        62.5,
        8,
        8.5,
        1,
        "bien",
      ],
      [
        "2026-12-01T09:30:00.000Z",
        "Aperturas",
        "Pecho",
        1,
        12,
        8,
        null,
        null,
        null,
      ],
      [
        "2026-12-03T09:30:00.000Z",
        "Press banca",
        "Pecho",
        1,
        65,
        8,
        null,
        null,
        null,
      ],
    ]);
  });
});

describe("cardioRows", () => {
  it("uses the Spanish type label and minutes", () => {
    expect(cardioRows(data).rows).toEqual([
      ["2026-12-02T07:00:00.000Z", "Correr", 30.17, 5.2, null],
    ]);
  });
});

describe("weightRows and nutritionRows", () => {
  it("keep the calendar day and empty optionals", () => {
    expect(weightRows(data).rows).toEqual([["2026-12-01", 80.4]]);
    expect(nutritionRows(data).rows).toEqual([
      ["2026-12-01", 2400, 160, null, 70],
    ]);
  });
});
