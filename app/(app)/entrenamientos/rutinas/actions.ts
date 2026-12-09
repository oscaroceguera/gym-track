"use server";

import { redirect } from "next/navigation";
import * as z from "zod";
import { requireUser } from "@/lib/auth/session";
import { areExercisesVisible } from "@/lib/data/exercises";
import { deleteTemplate, saveTemplate } from "@/lib/data/templates";
import { templateInput } from "@/lib/templates/schema";

export type TemplateFormState = {
  fieldErrors?: { name?: string; daysOfWeek?: string; exerciseIds?: string };
  error?: string;
};

const NOT_FOUND = "No encontramos esa rutina.";
const templateId = z.uuid();

/** The editor keeps its draft in client state, so errors only need messages. */
export async function saveTemplateAction(
  _prev: TemplateFormState,
  formData: FormData,
): Promise<TemplateFormState> {
  const user = await requireUser();
  const rawId = formData.get("id");
  const id = rawId === null ? undefined : templateId.safeParse(rawId).data;
  if (rawId !== null && !id) return { error: NOT_FOUND };

  const result = templateInput.safeParse({
    name: String(formData.get("name") ?? ""),
    daysOfWeek: formData.getAll("days"),
    exerciseIds: formData.getAll("exerciseIds"),
  });
  if (!result.success) {
    const { fieldErrors } = z.flattenError(result.error);
    return {
      fieldErrors: {
        name: fieldErrors.name?.[0],
        daysOfWeek: fieldErrors.daysOfWeek?.[0],
        exerciseIds: fieldErrors.exerciseIds?.[0],
      },
    };
  }

  if (!(await areExercisesVisible(user.id, result.data.exerciseIds))) {
    return { fieldErrors: { exerciseIds: "Hay un ejercicio inválido." } };
  }

  const saved = await saveTemplate(user.id, result.data, id);
  if (!saved) return { error: NOT_FOUND };
  redirect("/entrenamientos");
}

export async function deleteTemplateAction(id: string) {
  const user = await requireUser();
  const parsed = templateId.safeParse(id);
  if (parsed.success) await deleteTemplate(user.id, parsed.data);
  redirect("/entrenamientos");
}
