import "server-only";
import { db } from "@/lib/data/db";
import { dateToDay, dayToDate } from "@/lib/dates";
import type { NutritionInput } from "@/lib/nutrition/schema";

export type NutritionEntry = {
  day: string;
  calories: number;
  proteinG: number;
  carbsG: number | null;
  fatG: number | null;
};

const DAY_MS = 24 * 60 * 60 * 1000;

/** One log per day: saving a day that has one replaces it. */
export async function saveNutrition(
  userId: string,
  { day, ...input }: NutritionInput,
) {
  const date = dayToDate(day);
  const fields = {
    calories: input.calories,
    proteinG: input.proteinG,
    carbsG: input.carbsG ?? null,
    fatG: input.fatG ?? null,
  };
  await db.nutritionLog.upsert({
    where: { userId_date: { userId, date } },
    create: { userId, date, ...fields },
    update: fields,
  });
}

/** Logs of the last `days` days (one extra for time zones), newest first. */
export async function listNutrition(
  userId: string,
  days = 30,
): Promise<NutritionEntry[]> {
  const rows = await db.nutritionLog.findMany({
    where: {
      userId,
      date: { gte: new Date(Date.now() - (days + 1) * DAY_MS) },
    },
    orderBy: { date: "desc" },
    select: {
      date: true,
      calories: true,
      proteinG: true,
      carbsG: true,
      fatG: true,
    },
  });
  return rows.map(({ date, ...row }) => ({ day: dateToDay(date), ...row }));
}

export async function deleteNutrition(userId: string, day: string) {
  await db.nutritionLog.deleteMany({ where: { userId, date: dayToDate(day) } });
}
