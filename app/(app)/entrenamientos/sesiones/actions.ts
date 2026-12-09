"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import * as z from "zod";
import { requireUser } from "@/lib/auth/session";
import { areExercisesVisible } from "@/lib/data/exercises";
import {
  addSessionExercise,
  deleteSet,
  deleteSession,
  finishSession,
  removeSessionExercise,
  saveSet,
  startSession,
} from "@/lib/data/workouts";
import { setInput } from "@/lib/workouts/schema";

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

export type FinishState = { error?: string };

const uuid = z.uuid();
const NOT_FOUND = "No encontramos ese entreno.";
const LIST = "/entrenamientos";

/** Starts a workout (from a routine, or free with null), or reopens the active one. */
export async function startSessionAction(templateId: string | null) {
  const user = await requireUser();
  const parsed = templateId === null ? undefined : uuid.safeParse(templateId);
  if (parsed && !parsed.success) redirect(LIST);
  const id = await startSession(user.id, parsed?.data);
  redirect(id ? `${LIST}/sesiones/${id}` : LIST);
}

export async function addExerciseAction(sessionId: string, exerciseId: string) {
  const user = await requireUser();
  const ids = z.tuple([uuid, uuid]).safeParse([sessionId, exerciseId]);
  if (!ids.success || !(await areExercisesVisible(user.id, [exerciseId]))) {
    return;
  }
  await addSessionExercise(user.id, sessionId, exerciseId);
  refresh();
}

export async function removeExerciseAction(
  sessionId: string,
  exerciseId: string,
) {
  const user = await requireUser();
  const ids = z.tuple([uuid, uuid]).safeParse([sessionId, exerciseId]);
  if (!ids.success) return;
  await removeSessionExercise(user.id, sessionId, exerciseId);
  refresh();
}

export async function saveSetAction(
  _prev: SetFormState,
  formData: FormData,
): Promise<SetFormState> {
  const user = await requireUser();
  const field = (name: string) => formData.get(name) ?? "";
  const result = setInput.safeParse({
    id: field("id"),
    sessionId: field("sessionId"),
    exerciseId: field("exerciseId"),
    weightKg: field("weightKg"),
    reps: field("reps"),
    rpe: field("rpe"),
    rir: field("rir"),
    notes: field("notes"),
  });
  if (!result.success) {
    const { fieldErrors } = z.flattenError(result.error);
    if (fieldErrors.id || fieldErrors.sessionId || fieldErrors.exerciseId) {
      return { error: NOT_FOUND };
    }
    return {
      fieldErrors: {
        weightKg: fieldErrors.weightKg?.[0],
        reps: fieldErrors.reps?.[0],
        rpe: fieldErrors.rpe?.[0],
        rir: fieldErrors.rir?.[0],
        notes: fieldErrors.notes?.[0],
      },
    };
  }
  if (!(await saveSet(user.id, result.data))) return { error: NOT_FOUND };
  refresh();
  return {};
}

export async function deleteSetAction(id: string) {
  const user = await requireUser();
  const parsed = uuid.safeParse(id);
  if (!parsed.success) return;
  await deleteSet(user.id, parsed.data);
  refresh();
}

export async function finishSessionAction(id: string): Promise<FinishState> {
  const user = await requireUser();
  const parsed = uuid.safeParse(id);
  const result = parsed.success
    ? await finishSession(user.id, parsed.data)
    : "not-found";
  if (result === "empty") {
    return {
      error: "Registra al menos un set o cardio, o descarta el entreno.",
    };
  }
  if (result === "not-found") return { error: NOT_FOUND };
  redirect(LIST);
}

/** Discards the active workout (back to the list) or deletes a finished one (back to the history). */
export async function deleteSessionAction(
  id: string,
  from: "workout" | "history",
) {
  const user = await requireUser();
  const parsed = uuid.safeParse(id);
  if (parsed.success) await deleteSession(user.id, parsed.data);
  redirect(from === "history" ? `${LIST}/historial` : LIST);
}
