import { toDateInput } from "@/lib/dates";

/**
 * When the cardio happened, from the picked day: the original time if the day didn't
 * change, now if it is today, else local noon (so time zones never shift the day).
 */
export function performedAtFor(
  day: string,
  { now, original }: { now: Date; original?: Date },
): Date {
  if (original && toDateInput(original) === day) return original;
  if (toDateInput(now) === day) return now;
  const [year, month, date] = day.split("-").map(Number);
  return new Date(year, month - 1, date, 12);
}
