"use client";

import { useId, useState } from "react";
import {
  deleteWeightAction,
  saveWeightAction,
} from "@/app/(app)/progreso/actions";
import {
  DailyLogButtons,
  DayField,
  RecentDays,
  useDailyLogAction,
  useToday,
} from "@/components/daily-log";
import { StepperInput } from "@/components/stepper-input";
import { WeightChart } from "@/components/weight-chart";
import type { WeightEntry } from "@/lib/data/weight";
import { MAX_BODY_WEIGHT_KG, MIN_BODY_WEIGHT_KG } from "@/lib/weight/schema";

const RECENT = 10;

/** Weight form, chart and recent logs. `entries` is the whole history, oldest first. */
export function WeightTracker({ entries }: { entries: WeightEntry[] }) {
  // Unique ids: Next keeps visited pages mounted (hidden), so fixed ids would collide.
  const uid = useId();
  const today = useToday();
  const [picked, setPicked] = useState<string | null>(null);
  const day = picked ?? today ?? "";
  // What the user typed for this day; null shows the saved value (or the latest weight).
  const [draft, setDraft] = useState<string | null>(null);
  const saved = entries.find((entry) => entry.day === day);
  const weight =
    draft ?? String(saved?.weightKg ?? entries.at(-1)?.weightKg ?? "");

  const pick = (next: string) => {
    setPicked(next);
    setDraft(null);
  };

  const [fieldErrors, formAction, pending] = useDailyLogAction(
    saveWeightAction,
    day,
  );

  return (
    <>
      <WeightChart entries={entries} />

      <form action={formAction} noValidate className="flex flex-col gap-5">
        <DayField
          id={`${uid}-day`}
          day={day}
          onChange={pick}
          error={fieldErrors?.day}
        />
        <StepperInput
          id={`${uid}-weight`}
          name="weightKg"
          label="Peso (kg)"
          stepBy={0.1}
          min={MIN_BODY_WEIGHT_KG}
          max={MAX_BODY_WEIGHT_KG}
          inputMode="decimal"
          value={weight}
          onChange={setDraft}
          error={fieldErrors?.weightKg}
        />
        <DailyLogButtons
          pending={pending}
          exists={Boolean(saved)}
          what="este peso"
          onDelete={async () => {
            await deleteWeightAction(day);
            setDraft(null);
          }}
        />
      </form>

      <RecentDays
        title="Registros recientes"
        entries={entries.slice(-RECENT).reverse()}
        selected={day}
        onSelect={pick}
      >
        {(entry) => `${entry.weightKg} kg`}
      </RecentDays>
    </>
  );
}
