import { formatDay } from "@/lib/dates";

export type WeightPoint = { day: string; weightKg: number };

/** Chart points in date order, labeled "9 dic". */
export function toWeightSeries(entries: readonly WeightPoint[]) {
  return entries
    .toSorted((a, b) => a.day.localeCompare(b.day))
    .map(({ day, weightKg }) => ({
      day,
      label: formatDay(day, { weekday: false }),
      weightKg,
    }));
}
