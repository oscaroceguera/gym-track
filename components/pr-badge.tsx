import { Trophy } from "lucide-react";
import type { PRKind } from "@/lib/workouts/prs";

const labels: Record<PRKind, { short: string; long: string }> = {
  weight: { short: "PR peso", long: "Récord personal de peso" },
  e1rm: { short: "PR 1RM", long: "Récord personal de 1RM estimado" },
};

/** "PR peso" / "PR 1RM" next to a set that beat every earlier one. */
export function PRBadge({ kind }: { kind: PRKind }) {
  return (
    <span
      title={labels[kind].long}
      className="inline-flex shrink-0 items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-xs font-medium text-primary-foreground"
    >
      <Trophy aria-hidden className="size-3" />
      <span aria-hidden>{labels[kind].short}</span>
      <span className="sr-only">{labels[kind].long}</span>
    </span>
  );
}
