import { CardioType } from "@/lib/generated/prisma/enums";

export { CardioType };

/** Enum order: the order the type chips are shown in. */
export const cardioTypeOrder = Object.values(CardioType);

export const cardioTypeLabels: Record<CardioType, string> = {
  RUN: "Correr",
  BIKE: "Bici",
  ROW: "Remo",
  ELLIPTICAL: "Elíptica",
  STAIRS: "Escaladora",
  SWIM: "Nadar",
  WALK: "Caminar",
  OTHER: "Otro",
};
