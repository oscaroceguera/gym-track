import * as z from "zod";
import { CardioType } from "@/lib/cardio/types";

export const MAX_MINUTES = 1440;
const FUTURE_MARGIN_MS = 5 * 60 * 1000;
const YEAR_MS = 366 * 24 * 60 * 60 * 1000;

/** Empty form fields mean "not given". */
const optional = <T extends z.ZodType>(schema: T) =>
  z.preprocess(
    (v) => (v === "" || v === null ? undefined : v),
    schema.optional(),
  );

/** `now` is injectable for tests. */
export const cardioInput = (now = () => Date.now()) =>
  z.object({
    /** Generated in the browser: saving the same id again updates, never duplicates. */
    id: z.uuid(),
    sessionId: optional(z.uuid()),
    type: z.enum(CardioType, "Elige el tipo de cardio."),
    /** Typed in minutes; output in seconds, as stored. */
    durationSec: z.coerce
      .number("Escribe los minutos.")
      .int("Escribe los minutos.")
      .min(1, "Escribe los minutos.")
      .max(MAX_MINUTES, `Usa máximo ${MAX_MINUTES} minutos.`)
      .transform((minutes) => minutes * 60),
    distanceKm: optional(
      z.coerce
        .number("Escribe una distancia válida.")
        .min(0.01, "Escribe una distancia válida.")
        .max(999.99, "Escribe una distancia válida.")
        .transform((km) => Math.round(km * 100) / 100),
    ),
    calories: optional(
      z.coerce
        .number("Escribe calorías válidas.")
        .int("Escribe calorías válidas.")
        .min(1, "Escribe calorías válidas.")
        .max(9999, "Escribe calorías válidas."),
    ),
    performedAt: optional(
      z.iso
        .datetime({ offset: true, error: "Elige una fecha válida." })
        .transform((iso) => new Date(iso))
        .refine(
          (date) => date.getTime() <= now() + FUTURE_MARGIN_MS,
          "La fecha no puede ser futura.",
        )
        .refine(
          (date) => date.getTime() >= now() - YEAR_MS,
          "Usa una fecha del último año.",
        ),
    ),
  });

export type CardioInput = z.infer<ReturnType<typeof cardioInput>>;
