import { muscleGroupOrder, type MuscleGroup } from "./muscle-groups";

export type ExerciseItem = {
  id: string;
  name: string;
  muscleGroup: MuscleGroup;
  /** True for the user's own exercises, false for the shared catalog. */
  own: boolean;
};

/** Lowercase, no diacritics, single spaces: for search and duplicate checks. */
export function normalizeExerciseName(name: string): string {
  return name
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

export function filterExercises<T extends ExerciseItem>(
  list: T[],
  { query, muscleGroup }: { query: string; muscleGroup?: MuscleGroup },
): T[] {
  const needle = normalizeExerciseName(query);
  return list.filter(
    (exercise) =>
      (!muscleGroup || exercise.muscleGroup === muscleGroup) &&
      normalizeExerciseName(exercise.name).includes(needle),
  );
}

/** Groups in enum order, names alphabetical (Spanish collation), empty groups omitted. */
export function groupByMuscle<T extends ExerciseItem>(
  list: T[],
): { muscleGroup: MuscleGroup; exercises: T[] }[] {
  return muscleGroupOrder
    .map((muscleGroup) => ({
      muscleGroup,
      exercises: list
        .filter((exercise) => exercise.muscleGroup === muscleGroup)
        .sort((a, b) => a.name.localeCompare(b.name, "es")),
    }))
    .filter((group) => group.exercises.length > 0);
}
