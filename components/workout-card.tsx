import { ChevronRight, Trophy } from "lucide-react";
import Link from "next/link";
import { LocalDate } from "@/components/local-date";
import type { WorkoutSummary } from "@/lib/data/history";
import { formatDuration } from "@/lib/workouts/duration";

export const historyCard =
  "flex min-h-14 items-center justify-between gap-2 rounded-xl border px-4 py-3 outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50";

const plural = (n: number, one: string, many: string) =>
  `${n} ${n === 1 ? one : many}`;

/** A finished workout: routine, date, duration, counts and PRs; links to its detail. */
export function WorkoutCard({ item }: { item: WorkoutSummary }) {
  const counts = [
    item.exerciseCount > 0 &&
      plural(item.exerciseCount, "ejercicio", "ejercicios"),
    item.setCount > 0 && plural(item.setCount, "set", "sets"),
    item.cardioCount > 0 && plural(item.cardioCount, "cardio", "cardios"),
  ].filter(Boolean);
  return (
    <Link href={`/entrenamientos/historial/${item.id}`} className={historyCard}>
      <span className="flex-1">
        <span className="flex items-center gap-2 font-medium">
          {item.name ?? "Entreno libre"}
          {item.prCount > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-xs text-primary-foreground">
              <Trophy aria-hidden className="size-3" />
              {plural(item.prCount, "PR", "PRs")}
            </span>
          )}
        </span>
        <span className="block text-sm text-muted-foreground">
          <LocalDate date={item.date} /> ·{" "}
          {formatDuration(item.date, item.endedAt)}
        </span>
        <span className="block text-sm text-muted-foreground">
          {counts.join(" · ")}
        </span>
      </span>
      <ChevronRight
        aria-hidden
        className="size-5 shrink-0 text-muted-foreground"
      />
    </Link>
  );
}
