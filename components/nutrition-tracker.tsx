"use client";

import { useId, useState } from "react";
import {
  deleteNutritionAction,
  saveNutritionAction,
} from "@/app/(app)/nutricion/actions";
import {
  DailyLogButtons,
  DayField,
  RecentDays,
  useDailyLogAction,
  useToday,
} from "@/components/daily-log";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import type { NutritionEntry } from "@/lib/data/nutrition";
import type { NutritionField } from "@/lib/nutrition/schema";

const RECENT = 7;

const fields: {
  name: NutritionField;
  label: string;
  unit: string;
  optional?: boolean;
}[] = [
  { name: "calories", label: "Calorías", unit: "kcal" },
  { name: "proteinG", label: "Proteína (g)", unit: "g proteína" },
  {
    name: "carbsG",
    label: "Carbohidratos (g)",
    unit: "g carbs",
    optional: true,
  },
  { name: "fatG", label: "Grasas (g)", unit: "g grasas", optional: true },
];

/** "2200 kcal · 150 g proteína", plus carbs and fat when logged. */
export function nutritionSummary(entry: NutritionEntry) {
  return fields
    .filter(({ name }) => entry[name] !== null)
    .map(({ name, unit }) => `${entry[name]} ${unit}`)
    .join(" · ");
}

function Today({ entry }: { entry: NutritionEntry | undefined }) {
  return (
    <div className="rounded-xl border p-4">
      <h2 className="text-sm font-semibold text-muted-foreground">Hoy</h2>
      {entry ? (
        <dl className="mt-2 grid grid-cols-2 gap-3">
          {fields
            .filter(({ name }) => entry[name] !== null)
            .map(({ name, label }) => (
              <div key={name}>
                <dt className="text-sm text-muted-foreground">{label}</dt>
                <dd className="text-2xl font-semibold tabular-nums">
                  {entry[name]}
                </dd>
              </div>
            ))}
        </dl>
      ) : (
        <p className="mt-2 text-muted-foreground">Aún no registras nada hoy.</p>
      )}
    </div>
  );
}

/** Today's totals, the day's form and recent logs (`entries` newest first). */
export function NutritionTracker({ entries }: { entries: NutritionEntry[] }) {
  // Unique ids: Next keeps visited pages mounted (hidden), so fixed ids would collide.
  const uid = useId();
  const today = useToday();
  const [picked, setPicked] = useState<string | null>(null);
  const day = picked ?? today ?? "";
  // What the user typed for this day; missing fields show the saved value.
  const [drafts, setDrafts] = useState<Partial<Record<NutritionField, string>>>(
    {},
  );
  const saved = entries.find((entry) => entry.day === day);
  const value = (name: NutritionField) =>
    drafts[name] ?? String(saved?.[name] ?? "");

  const pick = (next: string) => {
    setPicked(next);
    setDrafts({});
  };

  const [fieldErrors, formAction, pending] = useDailyLogAction(
    saveNutritionAction,
    day,
  );

  return (
    <>
      {/* Only the browser knows the user's today. */}
      {today === null ? (
        <div className="h-28 rounded-xl border" />
      ) : (
        <Today entry={entries.find((entry) => entry.day === today)} />
      )}

      <form action={formAction} noValidate className="flex flex-col gap-5">
        <DayField
          id={`${uid}-day`}
          day={day}
          onChange={pick}
          error={fieldErrors?.day}
        />
        <div className="grid grid-cols-2 gap-3">
          {fields.map(({ name, label, optional }) => (
            <Field key={name} data-invalid={!!fieldErrors?.[name]}>
              <FieldLabel htmlFor={`${uid}-${name}`}>{label}</FieldLabel>
              <Input
                id={`${uid}-${name}`}
                name={name}
                inputMode="numeric"
                autoComplete="off"
                placeholder={optional ? "Opcional" : undefined}
                value={value(name)}
                onChange={(event) =>
                  setDrafts((prev) => ({ ...prev, [name]: event.target.value }))
                }
                aria-invalid={!!fieldErrors?.[name]}
                className="h-12"
              />
              <FieldError>{fieldErrors?.[name]}</FieldError>
            </Field>
          ))}
        </div>
        <DailyLogButtons
          pending={pending}
          exists={Boolean(saved)}
          what="este registro"
          onDelete={async () => {
            await deleteNutritionAction(day);
            setDrafts({});
          }}
        />
      </form>

      <RecentDays
        title="Últimos días"
        entries={entries.slice(0, RECENT)}
        selected={day}
        onSelect={pick}
      >
        {nutritionSummary}
      </RecentDays>
    </>
  );
}
