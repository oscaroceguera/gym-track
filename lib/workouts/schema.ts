import * as z from "zod";
import { optional } from "@/lib/zod";

export const MAX_WEIGHT_KG = 9999.99;
export const MAX_REPS = 999;

export const setInput = z.object({
  id: z.uuid(),
  sessionId: z.uuid(),
  exerciseId: z.uuid(),
  weightKg: z.coerce
    .number("Escribe un peso válido.")
    .min(0, "Escribe un peso válido.")
    .max(MAX_WEIGHT_KG, "Escribe un peso válido.")
    .transform((kg) => Math.round(kg * 100) / 100),
  reps: z.coerce
    .number("Escribe las reps.")
    .int("Escribe las reps.")
    .min(1, "Escribe las reps.")
    .max(MAX_REPS, `Usa máximo ${MAX_REPS} reps.`),
  rpe: optional(
    z.coerce
      .number()
      .min(1, "RPE va de 1 a 10.")
      .max(10, "RPE va de 1 a 10.")
      .multipleOf(0.5, "RPE va de 0.5 en 0.5."),
  ),
  rir: optional(
    z.coerce
      .number()
      .int("RIR va de 0 a 10.")
      .min(0, "RIR va de 0 a 10.")
      .max(10, "RIR va de 0 a 10."),
  ),
  notes: optional(
    z
      .string()
      .trim()
      .max(200, "Usa máximo 200 caracteres.")
      .transform((s) => s || undefined),
  ),
});

export type SetInput = z.infer<typeof setInput>;

export type SetFormState = {
  fieldErrors?: {
    weightKg?: string;
    reps?: string;
    rpe?: string;
    rir?: string;
    notes?: string;
  };
  error?: string;
};

/** Parses the set form's fields; on failure, the messages to show next to them. */
export function parseSetForm(
  fields: Record<keyof SetInput, string>,
): { data: SetInput } | { state: SetFormState } {
  const result = setInput.safeParse(fields);
  if (result.success) return { data: result.data };
  const { fieldErrors } = z.flattenError(result.error);
  if (fieldErrors.id || fieldErrors.sessionId || fieldErrors.exerciseId) {
    return { state: { error: "No encontramos ese entreno." } };
  }
  return {
    state: {
      fieldErrors: {
        weightKg: fieldErrors.weightKg?.[0],
        reps: fieldErrors.reps?.[0],
        rpe: fieldErrors.rpe?.[0],
        rir: fieldErrors.rir?.[0],
        notes: fieldErrors.notes?.[0],
      },
    },
  };
}
