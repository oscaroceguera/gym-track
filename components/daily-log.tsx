"use client";

import { ChevronRight } from "lucide-react";
import { useActionState, useSyncExternalStore, type ReactNode } from "react";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { formatDay, toDateInput } from "@/lib/dates";
import { cn } from "@/lib/utils";

const noSubscribe = () => () => {};

/** The browser's "YYYY-MM-DD" today; null while rendering on the server, which can't know it. */
export function useToday(): string | null {
  return useSyncExternalStore(
    noSubscribe,
    () => toDateInput(new Date()),
    () => null,
  );
}

/**
 * A daily log's save action whose field errors only show for the day that was sent:
 * picking another day clears them.
 */
export function useDailyLogAction<Errors>(
  action: (
    prev: { fieldErrors?: Errors },
    formData: FormData,
  ) => Promise<{ fieldErrors?: Errors }>,
  day: string,
) {
  const [state, formAction, pending] = useActionState<
    { fieldErrors?: Errors; day?: string },
    FormData
  >(
    async (prev, formData) => ({
      ...(await action(prev, formData)),
      day: String(formData.get("day")),
    }),
    {},
  );
  const fieldErrors = state.day === day ? state.fieldErrors : undefined;
  return [fieldErrors, formAction, pending] as const;
}

/** The day being logged: picking a day with a log loads it into the form. */
export function DayField({
  id,
  day,
  onChange,
  error,
}: {
  id: string;
  day: string;
  onChange: (day: string) => void;
  error?: string;
}) {
  const today = useToday();
  return (
    <Field data-invalid={!!error}>
      <FieldLabel htmlFor={id}>Fecha</FieldLabel>
      <Input
        id={id}
        name="day"
        type="date"
        max={today ?? undefined}
        value={day}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={!!error}
        className="h-12"
      />
      <FieldError>{error}</FieldError>
    </Field>
  );
}

/** Save (or update) and, when the day already has a log, delete it after confirming. */
export function DailyLogButtons({
  pending,
  exists,
  what,
  onDelete,
}: {
  pending: boolean;
  exists: boolean;
  /** "este peso", "este registro"… for the confirmation title. */
  what: string;
  onDelete: () => Promise<void>;
}) {
  return (
    <div className="flex flex-col gap-3">
      <Button type="submit" disabled={pending} className="h-12 text-base">
        {pending ? "Guardando…" : exists ? "Actualizar" : "Guardar"}
      </Button>
      {exists && (
        <ConfirmDialog
          trigger={
            <Button
              variant="ghost"
              className="h-12 text-base text-destructive"
            />
          }
          title={`¿Borrar ${what}?`}
          description="No se puede deshacer."
          confirmLabel="Borrar"
          action={onDelete}
        >
          Borrar
        </ConfirmDialog>
      )}
    </div>
  );
}

/** Recent logs, newest first; tapping one loads it into the form. */
export function RecentDays<T extends { day: string }>({
  title,
  entries,
  selected,
  onSelect,
  children,
}: {
  title: string;
  entries: readonly T[];
  selected: string;
  onSelect: (day: string) => void;
  /** The summary of one log. */
  children: (entry: T) => ReactNode;
}) {
  if (entries.length === 0) return null;
  return (
    <>
      <h2 className="text-sm font-semibold text-muted-foreground">{title}</h2>
      <ul className="flex flex-col gap-2">
        {entries.map((entry) => (
          <li key={entry.day}>
            <button
              type="button"
              aria-pressed={entry.day === selected}
              onClick={() => onSelect(entry.day)}
              className={cn(
                "flex min-h-14 w-full items-center justify-between gap-2 rounded-xl border px-4 py-3 text-left outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50",
                entry.day === selected && "border-primary bg-primary/10",
              )}
            >
              <span>
                <span className="block font-medium">{children(entry)}</span>
                <span className="block text-sm text-muted-foreground">
                  {formatDay(entry.day)}
                </span>
              </span>
              <ChevronRight
                aria-hidden
                className="size-5 shrink-0 text-muted-foreground"
              />
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
