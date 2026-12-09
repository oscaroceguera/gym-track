"use client";

import { BottomSheet } from "@/components/bottom-sheet";
import { ExercisePicker } from "@/components/exercise-picker";
import type { ExerciseItem } from "@/lib/exercises/search";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  exercises: ExerciseItem[];
  /** Exercises already added, left out of the list. */
  excludeIds: string[];
  onSelect: (exercise: ExerciseItem) => void;
};

/** "Agregar ejercicio": a bottom sheet with the exercise picker (Rutinas, Entreno). */
export function ExercisePickerSheet({
  open,
  onOpenChange,
  exercises,
  excludeIds,
  onSelect,
}: Props) {
  return (
    <BottomSheet
      open={open}
      onOpenChange={onOpenChange}
      title="Agregar ejercicio"
    >
      <ExercisePicker
        exercises={exercises}
        excludeIds={excludeIds}
        onSelect={onSelect}
      />
    </BottomSheet>
  );
}
