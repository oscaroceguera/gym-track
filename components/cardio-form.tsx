"use client";

import { useActionState, useId, useRef, useState } from "react";
import {
  deleteCardioAction,
  saveCardioAction,
  type CardioFormState,
} from "@/app/(app)/entrenamientos/cardio/actions";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { StepperInput } from "@/components/stepper-input";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { performedAtFor } from "@/lib/cardio/dates";
import { toDateInput } from "@/lib/dates";
import { MAX_MINUTES } from "@/lib/cardio/schema";
import {
  cardioTypeLabels,
  cardioTypeOrder,
  type CardioType,
} from "@/lib/cardio/types";
import type { CardioItem } from "@/lib/data/cardio";
import { cn } from "@/lib/utils";

type Props = {
  /** The cardio being edited; omit to log a new one. */
  cardio?: CardioItem;
  /** Logging inside this workout: no date, and the workout refreshes instead of redirecting. */
  sessionId?: string;
  /** Called after saving or deleting inside a workout (closes the sheet). */
  onDone?: () => void;
};

const text = (value: number | null | undefined) =>
  value === null || value === undefined ? "" : String(value);

const chip =
  "inline-flex min-h-11 items-center justify-center rounded-full border px-4 text-sm font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50";

/** Logs or edits a cardio session, standalone (with date) or inside a workout. */
export function CardioForm({ cardio, sessionId, onDone }: Props) {
  const inWorkout = Boolean(sessionId ?? cardio?.sessionId);
  // Unique ids: Next keeps visited pages mounted (hidden), so fixed ids would collide.
  const uid = useId();
  const ids = {
    minutes: `${uid}-minutes`,
    distance: `${uid}-distance`,
    calories: `${uid}-calories`,
    day: `${uid}-day`,
  };
  // Created on first submit (not render, to keep SSR stable) and reused by retries,
  // so a double tap saves one cardio.
  const cardioId = useRef(cardio?.id ?? null);
  // Fields are controlled: React resets uncontrolled ones after every form action.
  const [type, setType] = useState<CardioType | undefined>(cardio?.type);
  const [minutes, setMinutes] = useState(
    cardio ? String(Math.round(cardio.durationSec / 60)) : "",
  );
  const [distance, setDistance] = useState(text(cardio?.distanceKm));
  const [calories, setCalories] = useState(text(cardio?.calories));
  const [day, setDay] = useState(() =>
    toDateInput(cardio?.performedAt ?? new Date()),
  );

  const [state, formAction, pending] = useActionState<
    CardioFormState,
    FormData
  >(async (prev, formData) => {
    cardioId.current ??= crypto.randomUUID();
    formData.set("id", cardioId.current);
    if (!inWorkout) {
      formData.set(
        "performedAt",
        performedAtFor(day, {
          now: new Date(),
          original: cardio?.performedAt,
        }).toISOString(),
      );
    }
    const next = await saveCardioAction(prev, formData);
    if (!next.error && !next.fieldErrors) onDone?.();
    return next;
  }, {});
  const { fieldErrors } = state;

  return (
    <form action={formAction} noValidate className="flex flex-1 flex-col gap-5">
      {sessionId && <input type="hidden" name="sessionId" value={sessionId} />}
      {type && <input type="hidden" name="type" value={type} />}

      <FieldSet data-invalid={!!fieldErrors?.type}>
        <FieldLegend variant="label">Tipo</FieldLegend>
        <div className="flex flex-wrap gap-2">
          {cardioTypeOrder.map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={type === value}
              onClick={() => setType(value)}
              className={cn(
                chip,
                type === value
                  ? "border-primary bg-primary text-primary-foreground"
                  : "text-muted-foreground",
              )}
            >
              {cardioTypeLabels[value]}
            </button>
          ))}
        </div>
        <FieldError>{fieldErrors?.type}</FieldError>
      </FieldSet>

      <StepperInput
        id={ids.minutes}
        name="minutes"
        label="Minutos"
        stepBy={5}
        min={1}
        max={MAX_MINUTES}
        inputMode="numeric"
        value={minutes}
        onChange={setMinutes}
        error={fieldErrors?.minutes}
      />

      <div className="grid grid-cols-2 gap-3">
        <Field data-invalid={!!fieldErrors?.distanceKm}>
          <FieldLabel htmlFor={ids.distance}>Distancia (km)</FieldLabel>
          <Input
            id={ids.distance}
            name="distanceKm"
            inputMode="decimal"
            autoComplete="off"
            placeholder="Opcional"
            value={distance}
            onChange={(event) => setDistance(event.target.value)}
            aria-invalid={!!fieldErrors?.distanceKm}
            className="h-12"
          />
          <FieldError>{fieldErrors?.distanceKm}</FieldError>
        </Field>
        <Field data-invalid={!!fieldErrors?.calories}>
          <FieldLabel htmlFor={ids.calories}>Calorías</FieldLabel>
          <Input
            id={ids.calories}
            name="calories"
            inputMode="numeric"
            autoComplete="off"
            placeholder="Opcional"
            value={calories}
            onChange={(event) => setCalories(event.target.value)}
            aria-invalid={!!fieldErrors?.calories}
            className="h-12"
          />
          <FieldError>{fieldErrors?.calories}</FieldError>
        </Field>
      </div>

      {!inWorkout && (
        <Field data-invalid={!!fieldErrors?.performedAt}>
          <FieldLabel htmlFor={ids.day}>Fecha</FieldLabel>
          <Input
            id={ids.day}
            type="date"
            value={day}
            onChange={(event) => setDay(event.target.value)}
            aria-invalid={!!fieldErrors?.performedAt}
            // Today comes from the browser's clock, which may differ from the server's.
            suppressHydrationWarning
            className="h-12"
          />
          <FieldError>{fieldErrors?.performedAt}</FieldError>
        </Field>
      )}

      <div aria-live="polite" className="text-sm empty:hidden">
        {state.error && <p className="text-destructive">{state.error}</p>}
      </div>

      <div className="mt-auto flex flex-col gap-3">
        <Button type="submit" disabled={pending} className="h-12 text-base">
          {pending ? "Guardando…" : "Guardar"}
        </Button>
        {cardio && (
          <ConfirmDialog
            trigger={
              <Button
                variant="ghost"
                className="h-12 text-base text-destructive"
              />
            }
            title="¿Borrar este cardio?"
            description="No se puede deshacer."
            confirmLabel="Borrar"
            action={async () => {
              await deleteCardioAction(cardio.id, inWorkout);
              onDone?.();
            }}
          >
            Borrar cardio
          </ConfirmDialog>
        )}
      </div>
    </form>
  );
}
