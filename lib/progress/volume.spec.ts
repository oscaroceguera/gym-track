import { describe, expect, it } from "vitest";
import {
  musclesWithVolume,
  weekStart,
  weeklyVolume,
  type VolumeRow,
} from "@/lib/progress/volume";

// Wednesday 9 Dec 2026, local time: the current week starts Monday 7 Dec.
const now = new Date(2026, 11, 9, 12);

const row = (
  date: Date,
  volumeKg: number,
  muscleGroup: VolumeRow["muscleGroup"] = "CHEST",
): VolumeRow => ({ startedAt: date, muscleGroup, volumeKg });

describe("weekStart", () => {
  it("moves Sunday back to the previous Monday", () => {
    expect(weekStart(new Date(2026, 11, 13, 23, 59))).toBe("2026-12-07");
  });

  it("keeps Monday", () => {
    expect(weekStart(new Date(2026, 11, 7, 0, 1))).toBe("2026-12-07");
  });

  it("crosses month boundaries", () => {
    expect(weekStart(new Date(2026, 11, 2))).toBe("2026-11-30");
  });
});

describe("weeklyVolume", () => {
  it("returns every week oldest first, empty ones as 0", () => {
    const weeks = weeklyVolume([], { now, weeks: 3 });
    expect(weeks.map((w) => w.week)).toEqual([
      "2026-11-23",
      "2026-11-30",
      "2026-12-07",
    ]);
    expect(weeks.every((w) => w.volumeKg === 0)).toBe(true);
    expect(weeks[2].label).toBe("7 dic");
  });

  it("defaults to 12 weeks", () => {
    expect(weeklyVolume([], { now })).toHaveLength(12);
  });

  it("adds rows of the same week and handles decimals", () => {
    const weeks = weeklyVolume(
      [
        row(new Date(2026, 11, 7, 8), 500),
        row(new Date(2026, 11, 9, 8), 62.5 * 8, "BACK"),
        row(new Date(2026, 11, 1, 8), 100),
      ],
      { now, weeks: 2 },
    );
    expect(weeks.map((w) => w.volumeKg)).toEqual([100, 1000]);
  });

  it("ignores rows outside the window", () => {
    const weeks = weeklyVolume(
      [row(new Date(2026, 10, 29, 20), 300), row(new Date(2026, 11, 20), 50)],
      { now, weeks: 2 },
    );
    expect(weeks.map((w) => w.volumeKg)).toEqual([0, 0]);
  });

  it("filters by muscle group", () => {
    const rows = [
      row(new Date(2026, 11, 8), 400, "CHEST"),
      row(new Date(2026, 11, 8), 250, "BACK"),
    ];
    expect(weeklyVolume(rows, { now, weeks: 1, muscle: "BACK" })).toEqual([
      { week: "2026-12-07", label: "7 dic", volumeKg: 250 },
    ]);
  });
});

describe("musclesWithVolume", () => {
  it("lists groups in enum order, once each", () => {
    expect(
      musclesWithVolume(
        [
          row(now, 1, "BACK"),
          row(now, 1, "CHEST"),
          row(now, 1, "BACK"),
          row(now, 0, "CORE"),
        ],
        { now },
      ),
    ).toEqual(["CHEST", "BACK"]);
  });

  it("ignores groups whose volume is older than the chart's weeks", () => {
    expect(
      musclesWithVolume(
        [row(new Date(2026, 10, 29), 300, "CALVES"), row(now, 1, "BACK")],
        { now, weeks: 2 },
      ),
    ).toEqual(["BACK"]);
  });
});
