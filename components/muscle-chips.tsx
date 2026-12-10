"use client";

import {
  muscleGroupLabels,
  type MuscleGroup,
} from "@/lib/exercises/muscle-groups";
import { cn } from "@/lib/utils";

const chip =
  "inline-flex min-h-11 shrink-0 items-center rounded-full border px-4 text-sm font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50";

/** "Todos" plus one chip per group, scrolling sideways; undefined = all. */
export function MuscleChips({
  groups,
  value,
  onChange,
}: {
  groups: readonly MuscleGroup[];
  value: MuscleGroup | undefined;
  onChange: (value: MuscleGroup | undefined) => void;
}) {
  const chips: { label: string; value?: MuscleGroup }[] = [
    { label: "Todos" },
    ...groups.map((group) => ({
      label: muscleGroupLabels[group],
      value: group,
    })),
  ];
  return (
    <div
      role="group"
      aria-label="Grupo muscular"
      className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1"
    >
      {chips.map((item) => {
        const active = value === item.value;
        return (
          <button
            key={item.label}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(item.value)}
            className={cn(
              chip,
              active
                ? "border-primary bg-primary text-primary-foreground"
                : "text-muted-foreground",
            )}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
