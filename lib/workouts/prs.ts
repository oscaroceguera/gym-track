export type PRKind = "weight" | "e1rm";

export type PRCandidate = {
  id: string;
  exerciseId: string;
  weightKg: number;
  reps: number;
};

/** Epley estimate; a single rep is the lift itself. */
export function estimatedOneRepMax(weightKg: number, reps: number): number {
  return reps === 1 ? weightKg : weightKg * (1 + reps / 30);
}

/**
 * Sets that beat (strictly) every earlier set of the same exercise, by weight or by
 * estimated 1RM. `sets` must be in chronological order; the first set of an exercise
 * is never a PR. Weight wins when both are beaten.
 */
export function detectPRs(sets: readonly PRCandidate[]): Map<string, PRKind> {
  const best = new Map<string, { weight: number; e1rm: number }>();
  const prs = new Map<string, PRKind>();
  for (const set of sets) {
    const e1rm = estimatedOneRepMax(set.weightKg, set.reps);
    const previous = best.get(set.exerciseId);
    if (!previous) {
      best.set(set.exerciseId, { weight: set.weightKg, e1rm });
      continue;
    }
    if (set.weightKg > previous.weight) prs.set(set.id, "weight");
    else if (e1rm > previous.e1rm) prs.set(set.id, "e1rm");
    previous.weight = Math.max(previous.weight, set.weightKg);
    previous.e1rm = Math.max(previous.e1rm, e1rm);
  }
  return prs;
}
