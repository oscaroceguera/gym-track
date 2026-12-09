"use client";

import { ArrowDown, ArrowUp, Plus, X } from "lucide-react";
import { useActionState, useState } from "react";
import {
  saveTemplateAction,
  type TemplateFormState,
} from "@/app/(app)/entrenamientos/rutinas/actions";
import { ExercisePicker } from "@/components/exercise-picker";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { muscleGroupLabels } from "@/lib/exercises/muscle-groups";
import type { ExerciseItem } from "@/lib/exercises/search";
import { weekDays } from "@/lib/templates/days";
import { moveItem } from "@/lib/templates/order";
import { MAX_TEMPLATE_EXERCISES } from "@/lib/templates/schema";
import { cn } from "@/lib/utils";

type Props = {
  /** Catalog plus the user's own exercises, to pick from. */
  exercises: ExerciseItem[];
  /** The routine being edited; omit to create one. */
  template?: {
    id: string;
    name: string;
    daysOfWeek: number[];
    exercises: ExerciseItem[];
  };
};

export function TemplateEditor({ exercises, template }: Props) {
  const [state, formAction, pending] = useActionState<
    TemplateFormState,
    FormData
  >(saveTemplateAction, {});
  const { fieldErrors } = state;
  const [name, setName] = useState(template?.name ?? "");
  const [days, setDays] = useState<number[]>(template?.daysOfWeek ?? []);
  const [items, setItems] = useState<ExerciseItem[]>(template?.exercises ?? []);
  const [pickerOpen, setPickerOpen] = useState(false);

  const toggleDay = (value: number) =>
    setDays((current) =>
      current.includes(value)
        ? current.filter((d) => d !== value)
        : [...current, value],
    );

  return (
    <form action={formAction} noValidate className="flex flex-1 flex-col gap-6">
      {template && <input type="hidden" name="id" value={template.id} />}
      {days.map((day) => (
        <input key={day} type="hidden" name="days" value={day} />
      ))}
      {items.map((item) => (
        <input key={item.id} type="hidden" name="exerciseIds" value={item.id} />
      ))}

      <FieldGroup>
        <Field data-invalid={!!fieldErrors?.name}>
          <FieldLabel htmlFor="name">Nombre</FieldLabel>
          <Input
            id="name"
            name="name"
            required
            maxLength={60}
            autoComplete="off"
            placeholder="Pierna, Empuje…"
            value={name}
            onChange={(event) => setName(event.target.value)}
            aria-invalid={!!fieldErrors?.name}
            className="h-12"
          />
          <FieldError>{fieldErrors?.name}</FieldError>
        </Field>

        <FieldSet data-invalid={!!fieldErrors?.daysOfWeek}>
          <FieldLegend variant="label">Días</FieldLegend>
          <div className="grid grid-cols-7 gap-1">
            {weekDays.map((day) => {
              const active = days.includes(day.value);
              return (
                <button
                  key={day.value}
                  type="button"
                  aria-pressed={active}
                  aria-label={day.label}
                  onClick={() => toggleDay(day.value)}
                  className={cn(
                    "flex h-12 items-center justify-center rounded-lg border text-base font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                    active
                      ? "border-primary bg-primary text-primary-foreground"
                      : "text-muted-foreground",
                  )}
                >
                  {day.initial}
                </button>
              );
            })}
          </div>
          <FieldError>{fieldErrors?.daysOfWeek}</FieldError>
        </FieldSet>

        <FieldSet data-invalid={!!fieldErrors?.exerciseIds}>
          <FieldLegend variant="label">Ejercicios</FieldLegend>
          {items.length > 0 && (
            <ol className="divide-y rounded-xl border">
              {items.map((item, index) => (
                <li key={item.id} className="flex items-center gap-1 pl-4">
                  <span className="flex-1 py-2">
                    <span className="block">{item.name}</span>
                    <span className="block text-xs text-muted-foreground">
                      {muscleGroupLabels[item.muscleGroup]}
                    </span>
                  </span>
                  <Button
                    type="button"
                    variant="ghost"
                    className="size-12"
                    aria-label={`Subir ${item.name}`}
                    disabled={index === 0}
                    onClick={() => setItems(moveItem(items, index, -1))}
                  >
                    <ArrowUp className="size-5" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    className="size-12"
                    aria-label={`Bajar ${item.name}`}
                    disabled={index === items.length - 1}
                    onClick={() => setItems(moveItem(items, index, 1))}
                  >
                    <ArrowDown className="size-5" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    className="size-12"
                    aria-label={`Quitar ${item.name}`}
                    onClick={() =>
                      setItems(items.filter((e) => e.id !== item.id))
                    }
                  >
                    <X className="size-5" />
                  </Button>
                </li>
              ))}
            </ol>
          )}
          <Button
            type="button"
            variant="outline"
            className="h-12 text-base"
            disabled={items.length >= MAX_TEMPLATE_EXERCISES}
            onClick={() => setPickerOpen(true)}
          >
            <Plus className="size-5" />
            Agregar ejercicio
          </Button>
          <FieldError>{fieldErrors?.exerciseIds}</FieldError>
        </FieldSet>
      </FieldGroup>

      <div aria-live="polite" className="text-sm empty:hidden">
        {state.error && <p className="text-destructive">{state.error}</p>}
      </div>

      <Button
        type="submit"
        disabled={pending}
        className="sticky bottom-[calc(3.5rem+env(safe-area-inset-bottom)+1rem)] mt-auto h-12 text-base shadow-lg"
      >
        {pending ? "Guardando…" : "Guardar"}
      </Button>

      <Sheet open={pickerOpen} onOpenChange={setPickerOpen}>
        <SheetContent
          side="bottom"
          className="mx-auto max-h-[85dvh] max-w-md overflow-y-auto rounded-t-xl px-4 pb-[calc(env(safe-area-inset-bottom)+1rem)]"
        >
          <SheetHeader className="px-0">
            <SheetTitle>Agregar ejercicio</SheetTitle>
          </SheetHeader>
          <ExercisePicker
            exercises={exercises}
            excludeIds={items.map((item) => item.id)}
            onSelect={(exercise) => {
              setItems((current) => [...current, exercise]);
              setPickerOpen(false);
            }}
          />
        </SheetContent>
      </Sheet>
    </form>
  );
}
