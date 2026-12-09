import * as z from "zod";
import { MuscleGroup } from "./muscle-groups";

/** Trims and collapses inner whitespace; keeps case and accents as typed. */
export function cleanExerciseName(name: string): string {
  return name.replace(/\s+/g, " ").trim();
}

export const exerciseInput = z.object({
  name: z
    .string()
    .transform(cleanExerciseName)
    .pipe(
      z
        .string()
        .min(2, "Usa al menos 2 caracteres.")
        .max(60, "Usa máximo 60 caracteres."),
    ),
  muscleGroup: z.enum(MuscleGroup, "Elige un grupo muscular."),
});

export type ExerciseInput = z.infer<typeof exerciseInput>;
