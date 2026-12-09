import * as z from "zod";
import { nameField } from "@/lib/name";

export const MAX_TEMPLATE_EXERCISES = 30;

const unique = <T>(list: T[]) => new Set(list).size === list.length;

export const templateInput = z.object({
  name: nameField,
  daysOfWeek: z
    .array(z.coerce.number().int().min(0).max(6), "Elige días válidos.")
    .refine(unique, "Elige días válidos.")
    .transform((days) => [...days].sort((a, b) => a - b)),
  exerciseIds: z
    .array(z.uuid("Hay un ejercicio inválido."))
    .min(1, "Agrega al menos un ejercicio.")
    .max(
      MAX_TEMPLATE_EXERCISES,
      `Usa máximo ${MAX_TEMPLATE_EXERCISES} ejercicios.`,
    )
    .refine(unique, "No repitas ejercicios."),
});

export type TemplateInput = z.infer<typeof templateInput>;
