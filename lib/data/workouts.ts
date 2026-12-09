import "server-only";
import { db } from "@/lib/data/db";
import type { ExerciseItem } from "@/lib/exercises/search";
import { Prisma } from "@/lib/generated/prisma/client";
import { prefillSet, type SetValues } from "@/lib/workouts/prefill";
import type { SetInput } from "@/lib/workouts/schema";

export type SessionSet = SetValues & { id: string; notes: string | null };

export type SessionExerciseDetail = {
  exercise: ExerciseItem;
  sets: SessionSet[];
  /** Values for the next set, or null for an empty form. */
  prefill: SetValues | null;
};

export type SessionDetail = {
  id: string;
  templateName: string | null;
  exercises: SessionExerciseDetail[];
};

type Tx = Prisma.TransactionClient;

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

const isUniqueViolation = (error: unknown) =>
  error instanceof Prisma.PrismaClientKnownRequestError &&
  error.code === "P2002";

/** True if the session is the user's and not finished: every write needs this. */
async function isActive(tx: Tx, userId: string, sessionId: string) {
  const session = await tx.workoutSession.findFirst({
    where: { id: sessionId, userId, endedAt: null },
    select: { id: true },
  });
  return session !== null;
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

/** The user's workout with its exercises, sets and prefills; "ended" once finished. */
export async function getSession(
  userId: string,
  id: string,
): Promise<SessionDetail | "ended" | null> {
  const session = await db.workoutSession.findFirst({
    where: { id, userId },
    select: {
      id: true,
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
    },
  });
  if (!session) return null;
  if (session.endedAt) return "ended";

  const sets = session.sets.map(({ exerciseId, notes, id: setId, ...row }) => ({
    exerciseId,
    set: { id: setId, notes, ...toSetValues(row) },
  }));

  const exercises = await Promise.all(
    session.exercises.map(
      async ({ exercise: { userId: owner, ...exercise } }) => {
        const own = sets
          .filter((s) => s.exerciseId === exercise.id)
          .map((s) => s.set);
        const history = own.length
          ? null
          : await lastWorkoutFirstSet(userId, exercise.id);
        return {
          exercise: { ...exercise, own: owner !== null },
          sets: own,
          prefill: prefillSet(own, history),
        };
      },
    ),
  );

  return {
    id: session.id,
    templateName: session.template?.name ?? null,
    exercises,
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
    if (!(await isActive(tx, userId, sessionId))) return false;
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
    if (!(await isActive(tx, userId, sessionId))) return;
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
      if (!(await isActive(tx, userId, sessionId))) return false;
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

/** Ends the user's active session; it needs at least one set. */
export async function finishSession(
  userId: string,
  id: string,
): Promise<"ok" | "no-sets" | "not-found"> {
  const { count } = await db.workoutSession.updateMany({
    where: { id, userId, endedAt: null, sets: { some: {} } },
    data: { endedAt: new Date() },
  });
  if (count > 0) return "ok";
  return (await isActive(db, userId, id)) ? "no-sets" : "not-found";
}

/** Deletes the user's active session and its sets. */
export async function discardSession(userId: string, id: string) {
  await db.workoutSession.deleteMany({
    where: { id, userId, endedAt: null },
  });
}
