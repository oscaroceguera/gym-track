import { cardioTypeLabels, type CardioType } from "@/lib/cardio/types";
import type { CsvCell } from "@/lib/export/csv";
import {
  muscleGroupLabels,
  type MuscleGroup,
} from "@/lib/exercises/muscle-groups";

/** Everything a user owns, as plain JSON (no ids, Decimals as numbers, dates as ISO strings). */
export type ExportData = {
  version: 1;
  exportedAt: string;
  user: { email: string };
  exercises: { name: string; muscleGroup: MuscleGroup; createdAt: string }[];
  templates: {
    name: string;
    daysOfWeek: number[];
    shared: boolean;
    createdAt: string;
    exercises: string[];
  }[];
  sessions: {
    startedAt: string;
    endedAt: string | null;
    notes: string | null;
    template: string | null;
    exercises: string[];
    sets: {
      exercise: string;
      muscleGroup: MuscleGroup;
      weightKg: number;
      reps: number;
      rpe: number | null;
      rir: number | null;
      notes: string | null;
      createdAt: string;
    }[];
  }[];
  cardio: {
    type: CardioType;
    durationSec: number;
    distanceKm: number | null;
    calories: number | null;
    performedAt: string;
  }[];
  weight: { date: string; weightKg: number }[];
  nutrition: {
    date: string;
    calories: number;
    proteinG: number;
    carbsG: number | null;
    fatG: number | null;
  }[];
};

export type CsvTable = { headers: string[]; rows: CsvCell[][] };

/** One row per set; sets are numbered per exercise within each workout, in logged order. */
export function setRows({ sessions }: ExportData): CsvTable {
  return {
    headers: [
      "Fecha",
      "Ejercicio",
      "Grupo muscular",
      "Set",
      "Peso (kg)",
      "Reps",
      "RPE",
      "RIR",
      "Notas",
    ],
    rows: sessions.flatMap((session) => {
      const count = new Map<string, number>();
      return session.sets.map((set) => {
        const number = (count.get(set.exercise) ?? 0) + 1;
        count.set(set.exercise, number);
        return [
          session.startedAt,
          set.exercise,
          muscleGroupLabels[set.muscleGroup],
          number,
          set.weightKg,
          set.reps,
          set.rpe,
          set.rir,
          set.notes,
        ];
      });
    }),
  };
}

export function cardioRows({ cardio }: ExportData): CsvTable {
  return {
    headers: ["Fecha", "Tipo", "Duración (min)", "Distancia (km)", "Calorías"],
    rows: cardio.map((c) => [
      c.performedAt,
      cardioTypeLabels[c.type],
      Math.round((c.durationSec / 60) * 100) / 100,
      c.distanceKm,
      c.calories,
    ]),
  };
}

export function weightRows({ weight }: ExportData): CsvTable {
  return {
    headers: ["Fecha", "Peso (kg)"],
    rows: weight.map((w) => [w.date, w.weightKg]),
  };
}

export function nutritionRows({ nutrition }: ExportData): CsvTable {
  return {
    headers: [
      "Fecha",
      "Calorías",
      "Proteína (g)",
      "Carbohidratos (g)",
      "Grasas (g)",
    ],
    rows: nutrition.map((n) => [
      n.date,
      n.calories,
      n.proteinG,
      n.carbsG,
      n.fatG,
    ]),
  };
}
