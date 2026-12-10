import * as z from "zod";
import { dayInput } from "@/lib/dates";
import { required } from "@/lib/zod";

export const MIN_BODY_WEIGHT_KG = 20;
export const MAX_BODY_WEIGHT_KG = 400;
const INVALID = "Escribe un peso válido.";

/** `now` is injectable for tests. */
export const weightInput = (now = () => Date.now()) =>
  z.object({
    day: dayInput(now),
    weightKg: required(
      z.coerce
        .number(INVALID)
        .min(MIN_BODY_WEIGHT_KG, INVALID)
        .max(MAX_BODY_WEIGHT_KG, INVALID)
        .transform((kg) => Math.round(kg * 100) / 100),
    ),
  });

export type WeightInput = z.infer<ReturnType<typeof weightInput>>;
