"use server";

import { refresh } from "next/cache";
import * as z from "zod";
import { requireUser } from "@/lib/auth/session";
import { deleteWeight, saveWeight } from "@/lib/data/weight";
import { isDay } from "@/lib/dates";
import { weightInput } from "@/lib/weight/schema";

export type WeightFormState = {
  fieldErrors?: { day?: string; weightKg?: string };
};

export async function saveWeightAction(
  _prev: WeightFormState,
  formData: FormData,
): Promise<WeightFormState> {
  const user = await requireUser();
  const result = weightInput().safeParse({
    day: formData.get("day") ?? "",
    weightKg: formData.get("weightKg") ?? "",
  });
  if (!result.success) {
    const { fieldErrors } = z.flattenError(result.error);
    return {
      fieldErrors: {
        day: fieldErrors.day?.[0],
        weightKg: fieldErrors.weightKg?.[0],
      },
    };
  }
  await saveWeight(user.id, result.data);
  refresh();
  return {};
}

export async function deleteWeightAction(day: string) {
  const user = await requireUser();
  if (isDay(day)) await deleteWeight(user.id, day);
  refresh();
}
