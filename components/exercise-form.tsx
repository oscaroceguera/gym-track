"use client";

import Link from "next/link";
import { useActionState } from "react";
import {
  createExerciseAction,
  type ExerciseFormState,
} from "@/app/(app)/entrenamientos/ejercicios/actions";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  muscleGroupLabels,
  muscleGroupOrder,
} from "@/lib/exercises/muscle-groups";
import { cn } from "@/lib/utils";

export function ExerciseForm() {
  const [state, formAction, pending] = useActionState<
    ExerciseFormState,
    FormData
  >(createExerciseAction, {});
  const { fieldErrors, values } = state;

  return (
    <form action={formAction} noValidate className="flex flex-1 flex-col gap-6">
      <FieldGroup>
        <Field data-invalid={!!fieldErrors?.name}>
          <FieldLabel htmlFor="name">Nombre</FieldLabel>
          <Input
            id="name"
            name="name"
            required
            maxLength={60}
            autoComplete="off"
            defaultValue={values?.name}
            aria-invalid={!!fieldErrors?.name}
            className="h-12"
          />
          <FieldError>{fieldErrors?.name}</FieldError>
        </Field>
        <Field data-invalid={!!fieldErrors?.muscleGroup}>
          <FieldLabel htmlFor="muscleGroup">Grupo muscular</FieldLabel>
          <select
            id="muscleGroup"
            name="muscleGroup"
            required
            // Remount on each result so defaultValue reflects what was sent.
            key={values?.muscleGroup}
            defaultValue={values?.muscleGroup ?? ""}
            aria-invalid={!!fieldErrors?.muscleGroup}
            className="h-12 w-full rounded-lg border border-input bg-transparent px-2.5 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive dark:bg-input/30"
          >
            <option value="" disabled>
              Elige un grupo
            </option>
            {muscleGroupOrder.map((group) => (
              <option key={group} value={group}>
                {muscleGroupLabels[group]}
              </option>
            ))}
          </select>
          <FieldError>{fieldErrors?.muscleGroup}</FieldError>
        </Field>
      </FieldGroup>

      <div className="mt-auto flex flex-col gap-2">
        <Button type="submit" disabled={pending} className="h-12 text-base">
          {pending ? "Guardando…" : "Guardar"}
        </Button>
        <Link
          href="/entrenamientos/ejercicios"
          className={cn(buttonVariants({ variant: "ghost" }), "h-12 text-base")}
        >
          Cancelar
        </Link>
      </div>
    </form>
  );
}
