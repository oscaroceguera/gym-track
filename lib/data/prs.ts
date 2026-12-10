import "server-only";
import { db } from "@/lib/data/db";
import { detectPRs, type PRKind } from "@/lib/workouts/prs";

export type SetPR = { kind: PRKind; sessionId: string };

/**
 * PRs among the user's sets, for the given exercises (all when omitted). Computed from
 * every set in chronological order, so edits and deletes are always reflected.
 */
export async function getPRs(
  userId: string,
  exerciseIds?: string[],
): Promise<Map<string, SetPR>> {
  const rows = await db.set.findMany({
    where: {
      userId,
      ...(exerciseIds && { exerciseId: { in: exerciseIds } }),
    },
    orderBy: [{ session: { startedAt: "asc" } }, { position: "asc" }],
    select: {
      id: true,
      exerciseId: true,
      sessionId: true,
      weightKg: true,
      reps: true,
    },
  });
  const kinds = detectPRs(
    rows.map((row) => ({ ...row, weightKg: row.weightKg.toNumber() })),
  );
  const sessionOf = new Map(rows.map((row) => [row.id, row.sessionId]));
  return new Map(
    [...kinds].map(([id, kind]) => [
      id,
      { kind, sessionId: sessionOf.get(id)! },
    ]),
  );
}

export type RecentPR = {
  id: string;
  kind: PRKind;
  sessionId: string;
  exerciseName: string;
  weightKg: number;
  reps: number;
  date: Date;
};

/** The newest `limit` PRs (by workout date); `prs` from `getPRs`. */
export async function listRecentPRs(
  userId: string,
  prs: Map<string, SetPR>,
  limit = 5,
): Promise<RecentPR[]> {
  const rows = await db.set.findMany({
    // `getPRs` lists PRs oldest first, so the newest are at the end.
    where: { userId, id: { in: [...prs.keys()].slice(-limit) } },
    orderBy: [{ session: { startedAt: "desc" } }, { position: "desc" }],
    take: limit,
    select: {
      id: true,
      sessionId: true,
      weightKg: true,
      reps: true,
      exercise: { select: { name: true } },
      session: { select: { startedAt: true } },
    },
  });
  return rows.map((row) => ({
    id: row.id,
    kind: prs.get(row.id)!.kind,
    sessionId: row.sessionId,
    exerciseName: row.exercise.name,
    weightKg: row.weightKg.toNumber(),
    reps: row.reps,
    date: row.session.startedAt,
  }));
}
