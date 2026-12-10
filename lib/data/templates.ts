import "server-only";
import { db } from "@/lib/data/db";
import type { Prisma } from "@/lib/generated/prisma/client";
import type { Visibility } from "@/lib/generated/prisma/enums";
import {
  normalizeExerciseName,
  type ExerciseItem,
} from "@/lib/exercises/search";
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
  visibility: Visibility;
  exercises: ExerciseItem[];
};

export type SharedTemplate = TemplateDetail & {
  /** True when the viewer owns the routine (nothing to copy). */
  mine: boolean;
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
    select: templateSelect,
  });
  return template && toDetail(template);
}

const templateSelect = {
  id: true,
  userId: true,
  name: true,
  daysOfWeek: true,
  visibility: true,
  exercises: {
    orderBy: { position: "asc" },
    select: {
      exercise: {
        select: { id: true, name: true, muscleGroup: true, userId: true },
      },
    },
  },
} satisfies Prisma.WorkoutTemplateSelect;

type TemplateRow = Prisma.WorkoutTemplateGetPayload<{
  select: typeof templateSelect;
}>;

const toDetail = (template: TemplateRow): TemplateDetail => ({
  id: template.id,
  name: template.name,
  daysOfWeek: template.daysOfWeek,
  visibility: template.visibility,
  exercises: template.exercises.map(
    ({ exercise: { userId: owner, ...e } }) => ({
      ...e,
      own: owner !== null,
    }),
  ),
});

/** A routine the user may open by link: shared by anyone, or their own. */
export async function getSharedTemplate(
  userId: string,
  id: string,
): Promise<SharedTemplate | null> {
  const template = await db.workoutTemplate.findFirst({
    where: { id, OR: [{ visibility: "PUBLIC" }, { userId }] },
    select: templateSelect,
  });
  return (
    template && { ...toDetail(template), mine: template.userId === userId }
  );
}

/** Shares (PUBLIC) or unshares (PRIVATE) the user's routine. False if not theirs. */
export async function setTemplateVisibility(
  userId: string,
  id: string,
  visibility: Visibility,
) {
  const { count } = await db.workoutTemplate.updateMany({
    where: { id, userId },
    data: { visibility },
  });
  return count > 0;
}

/**
 * Copies a shared routine into the user's account as a private routine.
 * Catalog exercises are reused; the author's own exercises are matched by name
 * against the user's catalog + own exercises, or created. Copying their own
 * routine duplicates it. Null if not shared.
 */
export async function copySharedTemplate(
  userId: string,
  id: string,
): Promise<string | null> {
  return db.$transaction(async (tx) => {
    const template = await tx.workoutTemplate.findFirst({
      where: { id, OR: [{ visibility: "PUBLIC" }, { userId }] },
      select: templateSelect,
    });
    if (!template) return null;

    const visible = await tx.exercise.findMany({
      where: { OR: [{ userId: null }, { userId }] },
      select: { id: true, name: true },
    });
    const byName = new Map(
      visible.map((e) => [normalizeExerciseName(e.name), e.id]),
    );

    const exerciseIds: string[] = [];
    for (const { exercise } of template.exercises) {
      if (exercise.userId === null) {
        exerciseIds.push(exercise.id);
        continue;
      }
      const key = normalizeExerciseName(exercise.name);
      let mineId = byName.get(key);
      if (!mineId) {
        ({ id: mineId } = await tx.exercise.create({
          data: {
            userId,
            name: exercise.name,
            muscleGroup: exercise.muscleGroup,
          },
          select: { id: true },
        }));
        byName.set(key, mineId);
      }
      exerciseIds.push(mineId);
    }

    const { id: copyId } = await tx.workoutTemplate.create({
      data: {
        userId,
        name: template.name,
        daysOfWeek: template.daysOfWeek,
        exercises: {
          create: [...new Set(exerciseIds)].map((exerciseId, position) => ({
            exerciseId,
            position,
          })),
        },
      },
      select: { id: true },
    });
    return copyId;
  });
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
