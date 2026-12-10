import * as z from "zod";
import { dayInput } from "@/lib/dates";
import { optional, required } from "@/lib/zod";

/** A whole number from 0 to `max`, with one message for any invalid value. */
const amount = (max: number, message: string) =>
  z.coerce.number(message).int(message).min(0, message).max(max, message);

/** `now` is injectable for tests. */
export const nutritionInput = (now = () => Date.now()) =>
  z.object({
    day: dayInput(now),
    calories: required(amount(20000, "Escribe calorías válidas.")),
    proteinG: required(amount(1000, "Escribe gramos de proteína válidos.")),
    carbsG: optional(amount(2000, "Escribe gramos de carbohidratos válidos.")),
    fatG: optional(amount(1000, "Escribe gramos de grasa válidos.")),
  });

export type NutritionField = "calories" | "proteinG" | "carbsG" | "fatG";

export type NutritionInput = z.infer<ReturnType<typeof nutritionInput>>;
