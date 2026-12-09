import "server-only";
import { db } from "@/lib/data/db";
import type { ExerciseItem } from "@/lib/exercises/search";
import type { TemplateInput } from "@/lib/templates/schema";

export type TemplateSummary = {
  id: string;
  name: string;
  daysOfWeek: number[];
  exerciseCount: number;
};

export type TemplateDetail = {
  id: string;
  name: string;
  daysOfWeek: number[];
  exercises: ExerciseItem[];
};

export async function listTemplates(
  userId: string,
): Promise<TemplateSummary[]> {
  const rows = await db.workoutTemplate.findMany({
    where: { userId },
    select: {
      id: true,
      name: true,
      daysOfWeek: true,
      _count: { select: { exercises: true } },
    },
  });
  return rows
    .map(({ _count, ...template }) => ({
      ...template,
      exerciseCount: _count.exercises,
    }))
    .sort((a, b) => a.name.localeCompare(b.name, "es"));
}

export async function getTemplate(
  userId: string,
  id: string,
): Promise<TemplateDetail | null> {
  const template = await db.workoutTemplate.findFirst({
    where: { id, userId },
    select: {
      id: true,
      name: true,
      daysOfWeek: true,
      exercises: {
        orderBy: { position: "asc" },
        select: {
          exercise: {
            select: { id: true, name: true, muscleGroup: true, userId: true },
          },
        },
      },
    },
  });
  if (!template) return null;
  return {
    ...template,
    exercises: template.exercises.map(
      ({ exercise: { userId: owner, ...e } }) => ({
        ...e,
        own: owner !== null,
      }),
    ),
  };
}

/** Creates (no id) or updates the user's routine and replaces its exercises. Null if not theirs. */
export async function saveTemplate(
  userId: string,
  { exerciseIds, ...fields }: TemplateInput,
  id?: string,
): Promise<string | null> {
  return db.$transaction(async (tx) => {
    let templateId: string;
    if (id) {
      const { count } = await tx.workoutTemplate.updateMany({
        where: { id, userId },
        data: fields,
      });
      if (count === 0) return null;
      templateId = id;
      await tx.templateExercise.deleteMany({ where: { templateId } });
    } else {
      ({ id: templateId } = await tx.workoutTemplate.create({
        data: { ...fields, userId },
        select: { id: true },
      }));
    }
    await tx.templateExercise.createMany({
      data: exerciseIds.map((exerciseId, position) => ({
        templateId,
        exerciseId,
        position,
      })),
    });
    return templateId;
  });
}

export async function deleteTemplate(userId: string, id: string) {
  const { count } = await db.workoutTemplate.deleteMany({
    where: { id, userId },
  });
  return count > 0;
}
