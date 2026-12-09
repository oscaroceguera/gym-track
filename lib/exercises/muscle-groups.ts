import { MuscleGroup } from "@/lib/generated/prisma/enums";

export { MuscleGroup };

/** Enum order: the order groups are listed and filtered in. */
export const muscleGroupOrder = Object.values(MuscleGroup);

export const muscleGroupLabels: Record<MuscleGroup, string> = {
  CHEST: "Pecho",
  BACK: "Espalda",
  SHOULDERS: "Hombros",
  BICEPS: "Bíceps",
  TRICEPS: "Tríceps",
  FOREARMS: "Antebrazos",
  QUADS: "Cuádriceps",
  HAMSTRINGS: "Isquiotibiales",
  GLUTES: "Glúteos",
  CALVES: "Pantorrillas",
  CORE: "Core",
  FULL_BODY: "Cuerpo completo",
  OTHER: "Otro",
};
