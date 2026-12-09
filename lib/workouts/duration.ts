/** "45 min", "1 h 05 min" or "2 h"; at least 1 min. */
export function formatDuration(startedAt: Date, endedAt: Date): string {
  const minutes = Math.max(
    1,
    Math.round((endedAt.getTime() - startedAt.getTime()) / 60_000),
  );
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest === 0
    ? `${hours} h`
    : `${hours} h ${String(rest).padStart(2, "0")} min`;
}
