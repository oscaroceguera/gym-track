"use client";

import { useActionState, useRef, useState, useTransition } from "react";
import { StepperInput } from "@/components/stepper-input";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { queueChange } from "@/lib/offline/store";
import type { SetValues } from "@/lib/workouts/prefill";
import {
  MAX_REPS,
  MAX_WEIGHT_KG,
  parseSetForm,
  type SetFormState,
} from "@/lib/workouts/schema";

type Props = {
  userId: string;
  sessionId: string;
  exerciseId: string;
  /** Prefilled values for a new set, or the set being edited. */
  initial: SetValues | null;
  /** The set being edited; omit to log a new one. */
  editing?: { id: string; notes: string | null };
  /** Called after saving or deleting an edited set. */
  onDone?: () => void;
};

const text = (value: number | null | undefined) =>
  value === null || value === undefined ? "" : String(value);

const SAVE_FAILED = "No se pudo guardar el set en este teléfono.";

/**
 * Logs (or edits) one set. The change is saved on the phone first and synced from there, with
 * or without a connection. Its parent remounts it after each new set, so it starts prefilled.
 */
export function SetForm({
  userId,
  sessionId,
  exerciseId,
  initial,
  editing,
  onDone,
}: Props) {
  // Created on first submit (not render, to keep SSR stable) and reused by retries,
  // so a double tap or replay saves one set.
  const setId = useRef(editing?.id ?? null);
  const target = { userId, sessionId, exerciseId };
  const [state, formAction, pending] = useActionState<SetFormState, FormData>(
    async (_prev, formData) => {
      setId.current ??= crypto.randomUUID();
      const field = (name: string) => String(formData.get(name) ?? "");
      const parsed = parseSetForm({
        id: setId.current,
        sessionId,
        exerciseId,
        weightKg: field("weightKg"),
        reps: field("reps"),
        rpe: field("rpe"),
        rir: field("rir"),
        notes: field("notes"),
      });
      if ("state" in parsed) return parsed.state;
      try {
        await queueChange({
          kind: "save",
          id: parsed.data.id,
          ...target,
          set: parsed.data,
        });
      } catch {
        return { error: SAVE_FAILED };
      }
      onDone?.();
      return {};
    },
    {},
  );
  const [deleting, startDelete] = useTransition();
  const { fieldErrors } = state;
  // Fields are controlled: React resets uncontrolled ones after every form action,
  // which would wipe what was typed when the server returns an error.
  const [weight, setWeight] = useState(text(initial?.weightKg));
  const [reps, setReps] = useState(text(initial?.reps));
  const [rpe, setRpe] = useState(text(initial?.rpe));
  const [rir, setRir] = useState(text(initial?.rir));
  const [notes, setNotes] = useState(editing?.notes ?? "");
  const hasMore =
    initial?.rpe != null || initial?.rir != null || !!editing?.notes;

  return (
    <form action={formAction} noValidate className="flex flex-col gap-4">
      <div className="flex flex-col gap-3">
        <StepperInput
          id={`weight-${exerciseId}`}
          name="weightKg"
          label="Peso (kg)"
          stepBy={2.5}
          min={0}
          max={MAX_WEIGHT_KG}
          inputMode="decimal"
          value={weight}
          onChange={setWeight}
          error={fieldErrors?.weightKg}
        />
        <StepperInput
          id={`reps-${exerciseId}`}
          name="reps"
          label="Reps"
          stepBy={1}
          min={1}
          max={MAX_REPS}
          inputMode="numeric"
          value={reps}
          onChange={setReps}
          error={fieldErrors?.reps}
        />
      </div>

      <details
        open={hasMore || undefined}
        className="rounded-xl border px-4 [&[open]]:pb-4"
      >
        <summary className="flex min-h-12 cursor-pointer items-center text-sm font-medium text-muted-foreground">
          Más: RPE, RIR y notas
        </summary>
        <div className="grid grid-cols-2 gap-3">
          <Field data-invalid={!!fieldErrors?.rpe}>
            <FieldLabel htmlFor={`rpe-${exerciseId}`}>RPE</FieldLabel>
            <Input
              id={`rpe-${exerciseId}`}
              name="rpe"
              inputMode="decimal"
              autoComplete="off"
              placeholder="1–10"
              value={rpe}
              onChange={(event) => setRpe(event.target.value)}
              aria-invalid={!!fieldErrors?.rpe}
              className="h-12"
            />
            <FieldError>{fieldErrors?.rpe}</FieldError>
          </Field>
          <Field data-invalid={!!fieldErrors?.rir}>
            <FieldLabel htmlFor={`rir-${exerciseId}`}>RIR</FieldLabel>
            <Input
              id={`rir-${exerciseId}`}
              name="rir"
              inputMode="numeric"
              autoComplete="off"
              placeholder="0–10"
              value={rir}
              onChange={(event) => setRir(event.target.value)}
              aria-invalid={!!fieldErrors?.rir}
              className="h-12"
            />
            <FieldError>{fieldErrors?.rir}</FieldError>
          </Field>
          <Field data-invalid={!!fieldErrors?.notes} className="col-span-2">
            <FieldLabel htmlFor={`notes-${exerciseId}`}>Notas</FieldLabel>
            <Input
              id={`notes-${exerciseId}`}
              name="notes"
              maxLength={200}
              autoComplete="off"
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              aria-invalid={!!fieldErrors?.notes}
              className="h-12"
            />
            <FieldError>{fieldErrors?.notes}</FieldError>
          </Field>
        </div>
      </details>

      <div aria-live="polite" className="text-sm empty:hidden">
        {state.error && <p className="text-destructive">{state.error}</p>}
      </div>

      <Button type="submit" disabled={pending} className="h-12 text-base">
        {pending ? "Guardando…" : editing ? "Guardar cambios" : "Guardar set"}
      </Button>
      {editing && (
        <div className="grid grid-cols-2 gap-3">
          <Button
            type="button"
            variant="outline"
            className="h-12 text-base"
            onClick={onDone}
          >
            Cancelar
          </Button>
          <Button
            type="button"
            variant="destructive"
            className="h-12 text-base"
            disabled={deleting}
            onClick={() =>
              startDelete(async () => {
                await queueChange({
                  kind: "delete",
                  id: editing.id,
                  ...target,
                });
                onDone?.();
              })
            }
          >
            Borrar set
          </Button>
        </div>
      )}
    </form>
  );
}
