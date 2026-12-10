import "server-only";
import { db } from "@/lib/data/db";
import { dateToDay } from "@/lib/dates";
import type { ExportData } from "@/lib/export/rows";

const exerciseName = { select: { name: true } } as const;

/** All of the user's data, oldest first. Catalog exercises appear only by name. */
export async function getExportData(
  userId: string,
  email: string,
): Promise<ExportData> {
  const [exercises, templates, sessions, cardio, weight, nutrition] =
    await Promise.all([
      db.exercise.findMany({
        where: { userId },
        orderBy: { createdAt: "asc" },
        select: { name: true, muscleGroup: true, createdAt: true },
      }),
      db.workoutTemplate.findMany({
        where: { userId },
        orderBy: { createdAt: "asc" },
        select: {
          name: true,
          daysOfWeek: true,
          visibility: true,
          createdAt: true,
          exercises: {
            orderBy: { position: "asc" },
            select: { exercise: exerciseName },
          },
        },
      }),
      db.workoutSession.findMany({
        where: { userId },
        orderBy: { startedAt: "asc" },
        select: {
          startedAt: true,
          endedAt: true,
          notes: true,
          template: { select: { name: true } },
          exercises: {
            orderBy: { position: "asc" },
            select: { exerciseId: true, exercise: exerciseName },
          },
          sets: {
            orderBy: [{ position: "asc" }, { createdAt: "asc" }],
            select: {
              exerciseId: true,
              position: true,
              weightKg: true,
              reps: true,
              rpe: true,
              rir: true,
              notes: true,
              createdAt: true,
              exercise: { select: { name: true, muscleGroup: true } },
            },
          },
        },
      }),
      db.cardioSession.findMany({
        where: { userId },
        orderBy: { performedAt: "asc" },
        select: {
          type: true,
          durationSec: true,
          distanceKm: true,
          calories: true,
          performedAt: true,
        },
      }),
      db.weightLog.findMany({
        where: { userId },
        orderBy: { date: "asc" },
        select: { date: true, weightKg: true },
      }),
      db.nutritionLog.findMany({
        where: { userId },
        orderBy: { date: "asc" },
        select: {
          date: true,
          calories: true,
          proteinG: true,
          carbsG: true,
          fatG: true,
        },
      }),
    ]);

  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    user: { email },
    exercises: exercises.map((e) => ({
      ...e,
      createdAt: e.createdAt.toISOString(),
    })),
    templates: templates.map(({ visibility, createdAt, exercises, ...t }) => ({
      ...t,
      shared: visibility === "PUBLIC",
      createdAt: createdAt.toISOString(),
      exercises: exercises.map(({ exercise }) => exercise.name),
    })),
    sessions: sessions.map((s) => ({
      startedAt: s.startedAt.toISOString(),
      endedAt: s.endedAt?.toISOString() ?? null,
      notes: s.notes,
      template: s.template?.name ?? null,
      exercises: s.exercises.map(({ exercise }) => exercise.name),
      sets: byWorkoutOrder(s.sets, s.exercises).map(
        ({ exercise, weightKg, rpe, createdAt, position, ...set }) => ({
          exercise: exercise.name,
          number: position,
          muscleGroup: exercise.muscleGroup,
          weightKg: weightKg.toNumber(),
          reps: set.reps,
          rpe: rpe?.toNumber() ?? null,
          rir: set.rir,
          notes: set.notes,
          createdAt: createdAt.toISOString(),
        }),
      ),
    })),
    cardio: cardio.map((c) => ({
      ...c,
      distanceKm: c.distanceKm?.toNumber() ?? null,
      performedAt: c.performedAt.toISOString(),
    })),
    weight: weight.map((w) => ({
      date: dateToDay(w.date),
      weightKg: w.weightKg.toNumber(),
    })),
    nutrition: nutrition.map(({ date, ...n }) => ({
      date: dateToDay(date),
      ...n,
    })),
  };
}

/** Sets grouped by the workout's exercise order; `position` numbers sets within each exercise. */
function byWorkoutOrder<T extends { exerciseId: string; position: number }>(
  sets: T[],
  exercises: { exerciseId: string }[],
): T[] {
  const order = new Map(exercises.map((e, index) => [e.exerciseId, index]));
  const rank = (set: T) => order.get(set.exerciseId) ?? exercises.length;
  return [...sets].sort((a, b) => rank(a) - rank(b) || a.position - b.position);
}
