"use server";

import { refresh } from "next/cache";
import * as z from "zod";
import { requireUser } from "@/lib/auth/session";
import { deleteNutrition, saveNutrition } from "@/lib/data/nutrition";
import { isDay } from "@/lib/dates";
import { nutritionInput, type NutritionField } from "@/lib/nutrition/schema";

type Field = "day" | NutritionField;

export type NutritionFormState = {
  fieldErrors?: Partial<Record<Field, string>>;
};

export async function saveNutritionAction(
  _prev: NutritionFormState,
  formData: FormData,
): Promise<NutritionFormState> {
  const user = await requireUser();
  const field = (name: Field) => formData.get(name) ?? "";
  const result = nutritionInput().safeParse({
    day: field("day"),
    calories: field("calories"),
    proteinG: field("proteinG"),
    carbsG: field("carbsG"),
    fatG: field("fatG"),
  });
  if (!result.success) {
    const { fieldErrors } = z.flattenError(result.error);
    return {
      fieldErrors: {
        day: fieldErrors.day?.[0],
        calories: fieldErrors.calories?.[0],
        proteinG: fieldErrors.proteinG?.[0],
        carbsG: fieldErrors.carbsG?.[0],
        fatG: fieldErrors.fatG?.[0],
      },
    };
  }
  await saveNutrition(user.id, result.data);
  refresh();
  return {};
}

export async function deleteNutritionAction(day: string) {
  const user = await requireUser();
  if (isDay(day)) await deleteNutrition(user.id, day);
  refresh();
}
