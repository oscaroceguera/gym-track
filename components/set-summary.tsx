import { PRBadge } from "@/components/pr-badge";
import type { SessionSet } from "@/lib/data/workouts";
import { formatSet } from "@/lib/workouts/format";

/** One set: its number, "60 kg × 8", notes and PR badge (entreno activo e historial). */
export function SetSummary({ set, index }: { set: SessionSet; index: number }) {
  return (
    <>
      <span className="w-5 shrink-0 text-sm text-muted-foreground">
        {index + 1}
      </span>
      <span className="flex-1">
        <span className="block">{formatSet(set)}</span>
        {set.notes && (
          <span className="block text-xs text-muted-foreground">
            {set.notes}
          </span>
        )}
      </span>
      {set.pr && <PRBadge kind={set.pr} />}
    </>
  );
}
