export type SetValues = {
  weightKg: number;
  reps: number;
  rpe: number | null;
  rir: number | null;
};

/**
 * Values for the next set of an exercise: the last set of this workout, else the first set
 * of the last finished workout with it, else null (empty form). Notes are never copied.
 */
export function prefillSet(
  sessionSets: readonly SetValues[],
  lastWorkoutFirstSet: SetValues | null,
): SetValues | null {
  const source = sessionSets.at(-1) ?? lastWorkoutFirstSet;
  if (!source) return null;
  const { weightKg, reps, rpe, rir } = source;
  return { weightKg, reps, rpe, rir };
}
