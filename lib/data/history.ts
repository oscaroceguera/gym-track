import "server-only";
import { listRecentCardio, type CardioItem } from "@/lib/data/cardio";
import { db } from "@/lib/data/db";
import { getPRs, type SetPR } from "@/lib/data/prs";
import type { Prisma } from "@/lib/generated/prisma/client";
import { mergeHistory } from "@/lib/workouts/history";

export const HISTORY_PAGE_SIZE = 20;

export type WorkoutSummary = {
  kind: "workout";
  id: string;
  date: Date;
  endedAt: Date;
  name: string | null;
  exerciseCount: number;
  setCount: number;
  cardioCount: number;
  prCount: number;
};

export type CardioSummary = CardioItem & { kind: "cardio"; date: Date };

const workoutSummarySelect = {
  id: true,
  startedAt: true,
  endedAt: true,
  template: { select: { name: true } },
  sets: { distinct: ["exerciseId"], select: { exerciseId: true } },
  _count: { select: { sets: true, cardioSessions: true } },
} as const satisfies Prisma.WorkoutSessionSelect;

function toWorkoutSummary(
  s: Prisma.WorkoutSessionGetPayload<{ select: typeof workoutSummarySelect }>,
  prCount: Map<string, number>,
): WorkoutSummary {
  return {
    kind: "workout",
    id: s.id,
    date: s.startedAt,
    endedAt: s.endedAt!,
    name: s.template?.name ?? null,
    exerciseCount: s.sets.length,
    setCount: s._count.sets,
    cardioCount: s._count.cardioSessions,
    prCount: prCount.get(s.id) ?? 0,
  };
}

/** PRs per session id. */
function countPRs(prs: Map<string, SetPR>): Map<string, number> {
  const count = new Map<string, number>();
  for (const { sessionId } of prs.values()) {
    count.set(sessionId, (count.get(sessionId) ?? 0) + 1);
  }
  return count;
}

/** The newest finished workout, or null; `prs` from `getPRs` (awaited alongside the query). */
export async function getLastWorkout(
  userId: string,
  prs: Promise<Map<string, SetPR>>,
): Promise<WorkoutSummary | null> {
  const [session, prsBySet] = await Promise.all([
    db.workoutSession.findFirst({
      where: { userId, endedAt: { not: null } },
      orderBy: { startedAt: "desc" },
      select: workoutSummarySelect,
    }),
    prs,
  ]);
  return session && toWorkoutSummary(session, countPRs(prsBySet));
}

/**
 * Finished workouts and standalone cardio, newest first: the first `pages` pages
 * together, so "Ver más" keeps what was already shown.
 */
export async function listHistory(
  userId: string,
  pages: number,
): Promise<{ items: (WorkoutSummary | CardioSummary)[]; hasMore: boolean }> {
  const size = pages * HISTORY_PAGE_SIZE;
  // One extra from each source tells whether there is more.
  const take = size + 1;
  const [sessions, cardio, prs] = await Promise.all([
    db.workoutSession.findMany({
      where: { userId, endedAt: { not: null } },
      orderBy: { startedAt: "desc" },
      take,
      select: workoutSummarySelect,
    }),
    listRecentCardio(userId, take),
    getPRs(userId),
  ]);

  const prCount = countPRs(prs);
  const workouts = sessions.map((s) => toWorkoutSummary(s, prCount));
  const cardioItems: CardioSummary[] = cardio.map((c) => ({
    ...c,
    kind: "cardio",
    date: c.performedAt,
  }));

  return mergeHistory(workouts, cardioItems, 1, size);
}
