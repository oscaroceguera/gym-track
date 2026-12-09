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
