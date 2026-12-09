"use client";

import { ExercisePicker } from "@/components/exercise-picker";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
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
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        className="mx-auto max-h-[85dvh] max-w-md overflow-y-auto rounded-t-xl px-4 pb-[calc(env(safe-area-inset-bottom)+1rem)]"
      >
        <SheetHeader className="px-0">
          <SheetTitle>Agregar ejercicio</SheetTitle>
        </SheetHeader>
        <ExercisePicker
          exercises={exercises}
          excludeIds={excludeIds}
          onSelect={onSelect}
        />
      </SheetContent>
    </Sheet>
  );
}
