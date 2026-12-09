import * as z from "zod";
import { nameField } from "@/lib/name";
import { MuscleGroup } from "./muscle-groups";

export const exerciseInput = z.object({
  name: nameField,
  muscleGroup: z.enum(MuscleGroup, "Elige un grupo muscular."),
});

export type ExerciseInput = z.infer<typeof exerciseInput>;
