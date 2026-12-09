import { cardioTypeLabels, type CardioType } from "@/lib/cardio/types";

export type CardioValues = {
  type: CardioType;
  durationSec: number;
  distanceKm: number | null;
  calories: number | null;
};

/** "m:ss" from whole seconds (rounded first, so never "x:60"). */
function minSec(totalSec: number): string {
  const sec = Math.round(totalSec);
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
}

/** Pace or speed for the type ("6:00 /km", "30.0 km/h"), or null when it doesn't apply. */
export function formatPace(
  type: CardioType,
  durationSec: number,
  distanceKm: number | null,
): string | null {
  if (!distanceKm) return null;
  const secPerKm = durationSec / distanceKm;
  switch (type) {
    case "RUN":
    case "WALK":
      return `${minSec(secPerKm)} /km`;
    case "BIKE":
      return `${((distanceKm * 3600) / durationSec).toFixed(1)} km/h`;
    case "ROW":
      return `${minSec(secPerKm / 2)} /500 m`;
    case "SWIM":
      return `${minSec(secPerKm / 10)} /100 m`;
    default:
      return null;
  }
}

/** "Correr · 30 min · 5 km · 6:00 /km · 300 kcal" (optional parts only when given). */
export function formatCardio({
  type,
  durationSec,
  distanceKm,
  calories,
}: CardioValues): string {
  const parts = [cardioTypeLabels[type], `${Math.round(durationSec / 60)} min`];
  if (distanceKm) parts.push(`${distanceKm} km`);
  const pace = formatPace(type, durationSec, distanceKm);
  if (pace) parts.push(pace);
  if (calories) parts.push(`${calories} kcal`);
  return parts.join(" · ");
}
