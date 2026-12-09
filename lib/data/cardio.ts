import "server-only";
import type { CardioValues } from "@/lib/cardio/format";
import type { CardioInput } from "@/lib/cardio/schema";
import { db } from "@/lib/data/db";
import { isActiveSession, isUniqueViolation } from "@/lib/data/guards";

export type CardioItem = CardioValues & {
  id: string;
  /** Null for standalone cardio. */
  sessionId: string | null;
  performedAt: Date;
};

export const cardioSelect = {
  id: true,
  sessionId: true,
  type: true,
  durationSec: true,
  distanceKm: true,
  calories: true,
  performedAt: true,
} as const;

/** Decimal distance → number, for Client Components. */
export function toCardioItem<
  T extends { distanceKm: { toNumber(): number } | null },
>(row: T): Omit<T, "distanceKm"> & { distanceKm: number | null } {
  return { ...row, distanceKm: row.distanceKm?.toNumber() ?? null };
}

/**
 * Creates the cardio, or updates it if the client id already exists (edit or replay).
 * With sessionId it must be the user's active workout. False if not the user's.
 */
export async function saveCardio(
  userId: string,
  { id, sessionId, performedAt, ...input }: CardioInput,
): Promise<boolean> {
  const fields = {
    type: input.type,
    durationSec: input.durationSec,
    distanceKm: input.distanceKm ?? null,
    calories: input.calories ?? null,
  };
  try {
    return await db.$transaction(async (tx) => {
      const existing = await tx.cardioSession.findUnique({
        where: { id },
        select: { userId: true, sessionId: true },
      });
      if (existing) {
        if (existing.userId !== userId) return false;
        // Only standalone cardio has a date of its own; a workout's keeps its time.
        const date = existing.sessionId === null && performedAt;
        await tx.cardioSession.update({
          where: { id },
          data: date ? { ...fields, performedAt: date } : fields,
        });
        return true;
      }
      if (sessionId && !(await isActiveSession(tx, userId, sessionId))) {
        return false;
      }
      await tx.cardioSession.create({
        data: {
          ...fields,
          id,
          userId,
          sessionId: sessionId ?? null,
          performedAt: (!sessionId && performedAt) || new Date(),
        },
      });
      return true;
    });
  } catch (error) {
    // A concurrent replay of the same id created it first: still one row.
    if (isUniqueViolation(error)) {
      return (await db.cardioSession.count({ where: { id, userId } })) === 1;
    }
    throw error;
  }
}

export async function getCardio(
  userId: string,
  id: string,
): Promise<CardioItem | null> {
  const row = await db.cardioSession.findFirst({
    where: { id, userId },
    select: cardioSelect,
  });
  return row ? toCardioItem(row) : null;
}

/** The user's latest standalone cardio (not part of a workout). */
export async function listRecentCardio(
  userId: string,
  take = 3,
): Promise<CardioItem[]> {
  const rows = await db.cardioSession.findMany({
    where: { userId, sessionId: null },
    orderBy: { performedAt: "desc" },
    take,
    select: cardioSelect,
  });
  return rows.map(toCardioItem);
}

export async function deleteCardio(userId: string, id: string) {
  await db.cardioSession.deleteMany({ where: { id, userId } });
}
