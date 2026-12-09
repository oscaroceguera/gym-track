import "server-only";
import { listRecentCardio, type CardioItem } from "@/lib/data/cardio";
import { db } from "@/lib/data/db";
import { getPRs } from "@/lib/data/prs";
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
      select: {
        id: true,
        startedAt: true,
        endedAt: true,
        template: { select: { name: true } },
        sets: { distinct: ["exerciseId"], select: { exerciseId: true } },
        _count: { select: { sets: true, cardioSessions: true } },
      },
    }),
    listRecentCardio(userId, take),
    getPRs(userId),
  ]);

  const prCount = new Map<string, number>();
  for (const { sessionId } of prs.values()) {
    prCount.set(sessionId, (prCount.get(sessionId) ?? 0) + 1);
  }

  const workouts: WorkoutSummary[] = sessions.map((s) => ({
    kind: "workout",
    id: s.id,
    date: s.startedAt,
    endedAt: s.endedAt!,
    name: s.template?.name ?? null,
    exerciseCount: s.sets.length,
    setCount: s._count.sets,
    cardioCount: s._count.cardioSessions,
    prCount: prCount.get(s.id) ?? 0,
  }));
  const cardioItems: CardioSummary[] = cardio.map((c) => ({
    ...c,
    kind: "cardio",
    date: c.performedAt,
  }));

  return mergeHistory(workouts, cardioItems, 1, size);
}
