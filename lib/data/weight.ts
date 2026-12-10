import "server-only";
import { db } from "@/lib/data/db";
import { dateToDay, dayToDate } from "@/lib/dates";
import type { WeightInput } from "@/lib/weight/schema";

export type WeightEntry = { day: string; weightKg: number };

/** One weight per day: saving a day that has one replaces it. */
export async function saveWeight(
  userId: string,
  { day, weightKg }: WeightInput,
) {
  const date = dayToDate(day);
  await db.weightLog.upsert({
    where: { userId_date: { userId, date } },
    create: { userId, date, weightKg },
    update: { weightKg },
  });
}

/** The user's whole weight history, oldest first. */
export async function listWeight(userId: string): Promise<WeightEntry[]> {
  const rows = await db.weightLog.findMany({
    where: { userId },
    orderBy: { date: "asc" },
    select: { date: true, weightKg: true },
  });
  return rows.map(({ date, weightKg }) => ({
    day: dateToDay(date),
    weightKg: weightKg.toNumber(),
  }));
}

/** The most recent weight, or null. */
export async function getLatestWeight(
  userId: string,
): Promise<WeightEntry | null> {
  const row = await db.weightLog.findFirst({
    where: { userId },
    orderBy: { date: "desc" },
    select: { date: true, weightKg: true },
  });
  return row && { day: dateToDay(row.date), weightKg: row.weightKg.toNumber() };
}

export async function deleteWeight(userId: string, day: string) {
  await db.weightLog.deleteMany({ where: { userId, date: dayToDate(day) } });
}
