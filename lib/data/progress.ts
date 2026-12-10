import "server-only";
import { db } from "@/lib/data/db";
import type { VolumeRow } from "@/lib/progress/volume";

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * Volume of the user's finished workouts of the last `weeks` weeks (plus one, since
 * weeks are cut in the browser's time zone), one row per workout and muscle group.
 */
export async function listVolumeRows(
  userId: string,
  weeks = 12,
): Promise<VolumeRow[]> {
  const sets = await db.set.findMany({
    where: {
      userId,
      session: {
        endedAt: { not: null },
        startedAt: { gte: new Date(Date.now() - (weeks + 1) * WEEK_MS) },
      },
    },
    select: {
      sessionId: true,
      weightKg: true,
      reps: true,
      session: { select: { startedAt: true } },
      exercise: { select: { muscleGroup: true } },
    },
  });
  const rows = new Map<string, VolumeRow>();
  for (const set of sets) {
    const { muscleGroup } = set.exercise;
    const key = `${set.sessionId}:${muscleGroup}`;
    const row = rows.get(key) ?? {
      startedAt: set.session.startedAt,
      muscleGroup,
      volumeKg: 0,
    };
    row.volumeKg += set.weightKg.toNumber() * set.reps;
    rows.set(key, row);
  }
  return [...rows.values()];
}
