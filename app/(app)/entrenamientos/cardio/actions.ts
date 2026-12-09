"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import * as z from "zod";
import { requireUser } from "@/lib/auth/session";
import { cardioInput } from "@/lib/cardio/schema";
import { deleteCardio, saveCardio } from "@/lib/data/cardio";

export type CardioFormState = {
  fieldErrors?: {
    type?: string;
    minutes?: string;
    distanceKm?: string;
    calories?: string;
    performedAt?: string;
  };
  error?: string;
};

const NOT_FOUND = "No encontramos ese cardio.";
const LIST = "/entrenamientos";

/** From a workout (sessionId sent) it refreshes the workout; standalone it goes back to the list. */
export async function saveCardioAction(
  _prev: CardioFormState,
  formData: FormData,
): Promise<CardioFormState> {
  const user = await requireUser();
  const field = (name: string) => formData.get(name) ?? "";
  const result = cardioInput().safeParse({
    id: field("id"),
    sessionId: field("sessionId"),
    type: field("type"),
    durationSec: field("minutes"),
    distanceKm: field("distanceKm"),
    calories: field("calories"),
    performedAt: field("performedAt"),
  });
  if (!result.success) {
    const { fieldErrors } = z.flattenError(result.error);
    if (fieldErrors.id || fieldErrors.sessionId) return { error: NOT_FOUND };
    return {
      fieldErrors: {
        type: fieldErrors.type?.[0],
        minutes: fieldErrors.durationSec?.[0],
        distanceKm: fieldErrors.distanceKm?.[0],
        calories: fieldErrors.calories?.[0],
        performedAt: fieldErrors.performedAt?.[0],
      },
    };
  }
  if (!(await saveCardio(user.id, result.data))) return { error: NOT_FOUND };
  if (!result.data.sessionId) redirect(LIST);
  refresh();
  return {};
}

export async function deleteCardioAction(id: string, inWorkout: boolean) {
  const user = await requireUser();
  const parsed = z.uuid().safeParse(id);
  if (parsed.success) await deleteCardio(user.id, parsed.data);
  if (!inWorkout) redirect(LIST);
  refresh();
}
