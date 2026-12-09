"use server";

import { redirect } from "next/navigation";
import * as z from "zod";
import { requireUser } from "@/lib/auth/session";
import { createExercise, listExercises } from "@/lib/data/exercises";
import { Prisma } from "@/lib/generated/prisma/client";
import { exerciseInput } from "@/lib/exercises/schema";
import { normalizeExerciseName } from "@/lib/exercises/search";

export type ExerciseFormState = {
  values?: { name: string; muscleGroup: string };
  fieldErrors?: { name?: string; muscleGroup?: string };
};

const DUPLICATE = "Ya tienes un ejercicio con ese nombre.";

export async function createExerciseAction(
  _prev: ExerciseFormState,
  formData: FormData,
): Promise<ExerciseFormState> {
  const user = await requireUser();
  const values = {
    name: String(formData.get("name") ?? ""),
    muscleGroup: String(formData.get("muscleGroup") ?? ""),
  };

  const result = exerciseInput.safeParse(values);
  if (!result.success) {
    const { fieldErrors } = z.flattenError(result.error);
    return {
      values,
      fieldErrors: {
        name: fieldErrors.name?.[0],
        muscleGroup: fieldErrors.muscleGroup?.[0],
      },
    };
  }

  const name = normalizeExerciseName(result.data.name);
  const existing = await listExercises(user.id);
  if (existing.some((e) => normalizeExerciseName(e.name) === name)) {
    return { values, fieldErrors: { name: DUPLICATE } };
  }

  try {
    await createExercise(user.id, result.data);
  } catch (error) {
    // A concurrent create with the exact same name hits @@unique([userId, name]).
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return { values, fieldErrors: { name: DUPLICATE } };
    }
    throw error;
  }

  redirect("/entrenamientos/ejercicios");
}
