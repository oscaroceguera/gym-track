import "server-only";
import { cardioSelect, toCardioItem, type CardioItem } from "@/lib/data/cardio";
import { db } from "@/lib/data/db";
import type { ExerciseItem } from "@/lib/exercises/search";
import { isActiveSession, isUniqueViolation } from "@/lib/data/guards";
import { getPRs } from "@/lib/data/prs";
import type { Prisma } from "@/lib/generated/prisma/client";
import { prefillSet, type SetValues } from "@/lib/workouts/prefill";
import type { PRKind } from "@/lib/workouts/prs";
import type { SetInput } from "@/lib/workouts/schema";

export type SessionSet = SetValues & {
  id: string;
  notes: string | null;
  /** Whether this set was a personal record when it was lifted. */
  pr: PRKind | null;
};

export type SessionExercise = { exercise: ExerciseItem; sets: SessionSet[] };

export type SessionExerciseDetail = SessionExercise & {
  /** Values for the next set, or null for an empty form. */
  prefill: SetValues | null;
};

export type SessionDetail = {
  id: string;
  templateName: string | null;
  exercises: SessionExerciseDetail[];
  cardio: CardioItem[];
};

/** A finished workout for the history: only exercises that got sets. */
export type FinishedSession = Omit<SessionDetail, "exercises"> & {
  startedAt: Date;
  endedAt: Date;
  exercises: SessionExercise[];
};

const setSelect = {
  id: true,
  exerciseId: true,
  weightKg: true,
  reps: true,
  rpe: true,
  rir: true,
  notes: true,
} as const;

function toSetValues(row: {
  weightKg: Prisma.Decimal;
  reps: number;
  rpe: Prisma.Decimal | null;
  rir: number | null;
}): SetValues {
  return {
    weightKg: row.weightKg.toNumber(),
    reps: row.reps,
    rpe: row.rpe?.toNumber() ?? null,
    rir: row.rir,
  };
}

export async function getActiveSessionId(
  userId: string,
): Promise<string | null> {
  const session = await db.workoutSession.findFirst({
    where: { userId, endedAt: null },
    select: { id: true },
  });
  return session?.id ?? null;
}

/**
 * The open workout if there is one; otherwise starts one, copying the routine's exercises.
 * Null if the routine is not the user's.
 */
export async function startSession(
  userId: string,
  templateId?: string,
): Promise<string | null> {
  const active = await getActiveSessionId(userId);
  if (active) return active;

  let exerciseIds: string[] = [];
  if (templateId) {
    const template = await db.workoutTemplate.findFirst({
      where: { id: templateId, userId },
      select: {
        exercises: {
          orderBy: { position: "asc" },
          select: { exerciseId: true },
        },
      },
    });
    if (!template) return null;
    exerciseIds = template.exercises.map((e) => e.exerciseId);
  }

  try {
    const { id } = await db.workoutSession.create({
      data: {
        userId,
        templateId,
        exercises: {
          createMany: {
            data: exerciseIds.map((exerciseId, position) => ({
              exerciseId,
              position,
            })),
          },
        },
      },
      select: { id: true },
    });
    return id;
  } catch (error) {
    // A concurrent start hit "WorkoutSession_active_key": use the one that won.
    if (isUniqueViolation(error)) {
      const winner = await getActiveSessionId(userId);
      if (winner) return winner;
    }
    throw error;
  }
}

/** The user's workout with its exercises, their sets (with PRs) and cardio. */
async function loadSession(userId: string, id: string) {
  const session = await db.workoutSession.findFirst({
    where: { id, userId },
    select: {
      id: true,
      startedAt: true,
      endedAt: true,
      template: { select: { name: true } },
      exercises: {
        orderBy: { position: "asc" },
        select: {
          exercise: {
            select: { id: true, name: true, muscleGroup: true, userId: true },
          },
        },
      },
      sets: { orderBy: { position: "asc" }, select: setSelect },
      cardioSessions: { orderBy: { performedAt: "asc" }, select: cardioSelect },
    },
  });
  if (!session) return null;

  const prs = await getPRs(
    userId,
    session.exercises.map((e) => e.exercise.id),
  );
  const exercises: SessionExercise[] = session.exercises.map(
    ({ exercise: { userId: owner, ...exercise } }) => ({
      exercise: { ...exercise, own: owner !== null },
      sets: session.sets
        .filter((s) => s.exerciseId === exercise.id)
        .map(({ id: setId, notes, ...row }) => ({
          id: setId,
          notes,
          ...toSetValues(row),
          pr: prs.get(setId)?.kind ?? null,
        })),
    }),
  );

  return {
    id: session.id,
    templateName: session.template?.name ?? null,
    startedAt: session.startedAt,
    endedAt: session.endedAt,
    exercises,
    cardio: session.cardioSessions.map(toCardioItem),
  };
}

/** The user's active workout with prefills for the next sets; "ended" once finished. */
export async function getSession(
  userId: string,
  id: string,
): Promise<SessionDetail | "ended" | null> {
  const session = await loadSession(userId, id);
  if (!session) return null;
  if (session.endedAt) return "ended";

  const exercises = await Promise.all(
    session.exercises.map(async (e) => ({
      ...e,
      prefill: prefillSet(
        e.sets,
        e.sets.length ? null : await lastWorkoutFirstSet(userId, e.exercise.id),
      ),
    })),
  );
  return {
    id: session.id,
    templateName: session.templateName,
    exercises,
    cardio: session.cardio,
  };
}

/** The user's finished workout for the history; "active" while it is still open. */
export async function getFinishedSession(
  userId: string,
  id: string,
): Promise<FinishedSession | "active" | null> {
  const session = await loadSession(userId, id);
  if (!session) return null;
  if (!session.endedAt) return "active";
  return {
    ...session,
    endedAt: session.endedAt,
    exercises: session.exercises.filter((e) => e.sets.length > 0),
  };
}

/** First set of the exercise in the user's most recent finished workout that has it. */
async function lastWorkoutFirstSet(userId: string, exerciseId: string) {
  const row = await db.set.findFirst({
    where: { userId, exerciseId, session: { endedAt: { not: null } } },
    orderBy: [{ session: { startedAt: "desc" } }, { position: "asc" }],
    select: { weightKg: true, reps: true, rpe: true, rir: true },
  });
  return row ? toSetValues(row) : null;
}

/** Adds the exercise at the end (no-op if already there). False if the session is not active. */
export async function addSessionExercise(
  userId: string,
  sessionId: string,
  exerciseId: string,
) {
  return db.$transaction(async (tx) => {
    if (!(await isActiveSession(tx, userId, sessionId))) return false;
    const { _max } = await tx.sessionExercise.aggregate({
      where: { sessionId },
      _max: { position: true },
    });
    await tx.sessionExercise.createMany({
      data: { sessionId, exerciseId, position: (_max.position ?? -1) + 1 },
      skipDuplicates: true,
    });
    return true;
  });
}

/** Removes the exercise and its sets from an active session. */
export async function removeSessionExercise(
  userId: string,
  sessionId: string,
  exerciseId: string,
) {
  await db.$transaction(async (tx) => {
    if (!(await isActiveSession(tx, userId, sessionId))) return;
    await tx.set.deleteMany({ where: { userId, sessionId, exerciseId } });
    await tx.sessionExercise.deleteMany({ where: { sessionId, exerciseId } });
  });
}

/**
 * Creates the set, or updates it if the client id already exists (edit or replay), so the
 * same id never makes two sets. False if the session, exercise or set is not the user's.
 */
export async function saveSet(
  userId: string,
  { id, sessionId, exerciseId, ...fields }: SetInput,
): Promise<boolean> {
  const data = {
    weightKg: fields.weightKg,
    reps: fields.reps,
    rpe: fields.rpe ?? null,
    rir: fields.rir ?? null,
    notes: fields.notes ?? null,
  };
  try {
    return await db.$transaction(async (tx) => {
      if (!(await isActiveSession(tx, userId, sessionId))) return false;
      const inSession = await tx.sessionExercise.findFirst({
        where: { sessionId, exerciseId },
        select: { id: true },
      });
      if (!inSession) return false;

      const existing = await tx.set.findUnique({
        where: { id },
        select: { userId: true, sessionId: true, exerciseId: true },
      });
      if (existing) {
        if (
          existing.userId !== userId ||
          existing.sessionId !== sessionId ||
          existing.exerciseId !== exerciseId
        ) {
          return false;
        }
        await tx.set.update({ where: { id }, data });
        return true;
      }

      const { _max } = await tx.set.aggregate({
        where: { sessionId, exerciseId },
        _max: { position: true },
      });
      await tx.set.create({
        data: {
          ...data,
          id,
          userId,
          sessionId,
          exerciseId,
          position: (_max.position ?? 0) + 1,
        },
      });
      return true;
    });
  } catch (error) {
    // A concurrent replay of the same id created it first: still one set.
    if (isUniqueViolation(error)) {
      return (await db.set.count({ where: { id, userId } })) === 1;
    }
    throw error;
  }
}

export async function deleteSet(userId: string, id: string) {
  await db.set.deleteMany({
    where: { id, userId, session: { endedAt: null } },
  });
}

/** Ends the user's active session; it needs at least one set or cardio. */
export async function finishSession(
  userId: string,
  id: string,
): Promise<"ok" | "empty" | "not-found"> {
  const { count } = await db.workoutSession.updateMany({
    where: {
      id,
      userId,
      endedAt: null,
      OR: [{ sets: { some: {} } }, { cardioSessions: { some: {} } }],
    },
    data: { endedAt: new Date() },
  });
  if (count > 0) return "ok";
  return (await isActiveSession(db, userId, id)) ? "empty" : "not-found";
}

/** Deletes one of the user's workouts (active or finished) with its sets and cardio. */
export async function deleteSession(userId: string, id: string) {
  await db.workoutSession.deleteMany({ where: { id, userId } });
}
