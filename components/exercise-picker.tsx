"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import {
  muscleGroupLabels,
  muscleGroupOrder,
  type MuscleGroup,
} from "@/lib/exercises/muscle-groups";
import {
  filterExercises,
  groupByMuscle,
  type ExerciseItem,
} from "@/lib/exercises/search";
import { cn } from "@/lib/utils";

type Props = {
  exercises: ExerciseItem[];
  /** When given, each exercise is a button that picks it (Rutinas, Entreno). */
  onSelect?: (exercise: ExerciseItem) => void;
  /** Exercises to leave out, e.g. those already in a routine. */
  excludeIds?: string[];
};

const chip =
  "inline-flex min-h-11 shrink-0 items-center rounded-full border px-4 text-sm font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50";

export function ExercisePicker({
  exercises: all,
  onSelect,
  excludeIds = [],
}: Props) {
  const exercises = all.filter((e) => !excludeIds.includes(e.id));
  const [query, setQuery] = useState("");
  const [muscleGroup, setMuscleGroup] = useState<MuscleGroup>();
  // Only offer the groups that have exercises.
  const groups = muscleGroupOrder.filter((group) =>
    exercises.some((e) => e.muscleGroup === group),
  );
  const results = groupByMuscle(
    filterExercises(exercises, { query, muscleGroup }),
  );

  const chips: { label: string; value?: MuscleGroup }[] = [
    { label: "Todos" },
    ...groups.map((value) => ({ label: muscleGroupLabels[value], value })),
  ];

  return (
    <div className="flex flex-col gap-4">
      <Input
        type="search"
        placeholder="Buscar ejercicio"
        aria-label="Buscar ejercicio"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        className="h-12"
      />

      <div
        role="group"
        aria-label="Grupo muscular"
        className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1"
      >
        {chips.map(({ label, value }) => {
          const active = muscleGroup === value;
          return (
            <button
              key={label}
              type="button"
              aria-pressed={active}
              onClick={() => setMuscleGroup(value)}
              className={cn(
                chip,
                active
                  ? "border-primary bg-primary text-primary-foreground"
                  : "text-muted-foreground",
              )}
            >
              {label}
            </button>
          );
        })}
      </div>

      <div aria-live="polite">
        {results.length === 0 ? (
          <p className="py-8 text-center text-muted-foreground">
            No hay ejercicios que coincidan.
          </p>
        ) : (
          results.map(({ muscleGroup: group, exercises: items }) => (
            <section key={group} className="mb-4">
              <h2 className="py-2 text-sm font-semibold text-muted-foreground">
                {muscleGroupLabels[group]}
              </h2>
              <ul className="divide-y rounded-xl border">
                {items.map((exercise) => (
                  <li key={exercise.id}>
                    <ExerciseRow exercise={exercise} onSelect={onSelect} />
                  </li>
                ))}
              </ul>
            </section>
          ))
        )}
      </div>
    </div>
  );
}

function ExerciseRow({
  exercise,
  onSelect,
}: {
  exercise: ExerciseItem;
  onSelect?: Props["onSelect"];
}) {
  const content = (
    <>
      <span className="flex-1">{exercise.name}</span>
      {exercise.own && (
        <span className="rounded-full bg-secondary px-2 py-0.5 text-xs text-secondary-foreground">
          Propio
        </span>
      )}
    </>
  );
  const row = "flex min-h-12 w-full items-center gap-2 px-4 text-left";

  if (!onSelect) return <div className={row}>{content}</div>;
  return (
    <button
      type="button"
      onClick={() => onSelect(exercise)}
      className={cn(
        row,
        "outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50",
      )}
    >
      {content}
    </button>
  );
}
