import { formatDay, toDateInput } from "@/lib/dates";
import {
  muscleGroupOrder,
  type MuscleGroup,
} from "@/lib/exercises/muscle-groups";

/** Σ weight × reps of one workout's sets for one muscle group. */
export type VolumeRow = {
  startedAt: Date;
  muscleGroup: MuscleGroup;
  volumeKg: number;
};

export type WeekVolume = { week: string; label: string; volumeKg: number };

/** The local Monday ("YYYY-MM-DD") of the week the date falls in. */
export function weekStart(date: Date): string {
  const monday = new Date(date);
  monday.setDate(date.getDate() - ((date.getDay() + 6) % 7));
  return toDateInput(monday);
}

/**
 * Volume per local week for the last `weeks` weeks (current one included), oldest
 * first, with empty weeks as 0. Runs in the browser, so weeks follow the user's time zone.
 */
export function weeklyVolume(
  rows: readonly VolumeRow[],
  {
    now = new Date(),
    weeks = 12,
    muscle,
  }: { now?: Date; weeks?: number; muscle?: MuscleGroup } = {},
): WeekVolume[] {
  const totals = new Map<string, number>();
  for (let i = weeks - 1; i >= 0; i--) {
    const day = new Date(now);
    day.setDate(now.getDate() - 7 * i);
    totals.set(weekStart(day), 0);
  }
  for (const row of rows) {
    if (muscle && row.muscleGroup !== muscle) continue;
    const week = weekStart(row.startedAt);
    const total = totals.get(week);
    if (total !== undefined) totals.set(week, total + row.volumeKg);
  }
  return [...totals].map(([week, volumeKg]) => ({
    week,
    label: formatDay(week, { weekday: false }),
    volumeKg,
  }));
}

/**
 * Muscle groups with some volume in the same weeks `weeklyVolume` shows, in catalog
 * order (for the filter chips).
 */
export function musclesWithVolume(
  rows: readonly VolumeRow[],
  { now = new Date(), weeks = 12 }: { now?: Date; weeks?: number } = {},
): MuscleGroup[] {
  const oldest = new Date(now);
  oldest.setDate(now.getDate() - 7 * (weeks - 1));
  const from = weekStart(oldest);
  const present = new Set(
    rows
      .filter((row) => row.volumeKg > 0 && weekStart(row.startedAt) >= from)
      .map((row) => row.muscleGroup),
  );
  return muscleGroupOrder.filter((group) => present.has(group));
}
