import "server-only";
import { db } from "@/lib/data/db";
import type { ExerciseInput } from "@/lib/exercises/schema";
import type { ExerciseItem } from "@/lib/exercises/search";

/** The shared catalog plus the user's own exercises. */
export async function listExercises(userId: string): Promise<ExerciseItem[]> {
  const rows = await db.exercise.findMany({
    where: { OR: [{ userId: null }, { userId }] },
    select: { id: true, name: true, muscleGroup: true, userId: true },
  });
  return rows.map(({ userId: owner, ...exercise }) => ({
    ...exercise,
    own: owner !== null,
  }));
}

/** True if every id is a catalog exercise or one of the user's own. */
export async function areExercisesVisible(userId: string, ids: string[]) {
  const count = await db.exercise.count({
    where: { id: { in: ids }, OR: [{ userId: null }, { userId }] },
  });
  return count === new Set(ids).size;
}

export async function createExercise(userId: string, input: ExerciseInput) {
  await db.exercise.create({ data: { ...input, userId } });
}
