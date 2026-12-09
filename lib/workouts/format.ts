import type { SetValues } from "@/lib/workouts/prefill";

/** "60 kg × 8", plus " · RPE 8" / " · RIR 2" when given. */
export function formatSet({ weightKg, reps, rpe, rir }: SetValues): string {
  let text = `${weightKg} kg × ${reps}`;
  if (rpe !== null) text += ` · RPE ${rpe}`;
  if (rir !== null) text += ` · RIR ${rir}`;
  return text;
}
