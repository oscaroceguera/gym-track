"use client";

import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { step } from "@/lib/workouts/stepper";

type Props = {
  id: string;
  name: string;
  label: string;
  /** What −/+ add or subtract, e.g. 2.5 (kg) or 1 (reps). */
  stepBy: number;
  min: number;
  max: number;
  inputMode: "decimal" | "numeric";
  value: string;
  onChange: (value: string) => void;
  error?: string;
};

/** A number field with large −/+ buttons for one-handed use. */
export function StepperInput({
  id,
  name,
  label,
  stepBy,
  min,
  max,
  inputMode,
  value,
  onChange,
  error,
}: Props) {
  const bump = (delta: number) =>
    onChange(String(step(Number(value) || 0, delta, { min, max })));

  return (
    <Field data-invalid={!!error}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          className="size-12"
          aria-label={`Menos ${label.toLowerCase()}`}
          onClick={() => bump(-stepBy)}
        >
          <Minus className="size-5" />
        </Button>
        <Input
          id={id}
          name={name}
          inputMode={inputMode}
          autoComplete="off"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          aria-invalid={!!error}
          className="h-12 text-center text-lg font-medium"
        />
        <Button
          type="button"
          variant="outline"
          className="size-12"
          aria-label={`Más ${label.toLowerCase()}`}
          onClick={() => bump(stepBy)}
        >
          <Plus className="size-5" />
        </Button>
      </div>
      <FieldError>{error}</FieldError>
    </Field>
  );
}
