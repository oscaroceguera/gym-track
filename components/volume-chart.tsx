"use client";

import { useState } from "react";
import { Bar, BarChart, CartesianGrid, Tooltip, XAxis, YAxis } from "recharts";
import { useToday } from "@/components/daily-log";
import { MuscleChips } from "@/components/muscle-chips";
import type { MuscleGroup } from "@/lib/exercises/muscle-groups";
import {
  musclesWithVolume,
  weeklyVolume,
  type VolumeRow,
} from "@/lib/progress/volume";

const tick = { fill: "var(--muted-foreground)", fontSize: 12 };
const kg = new Intl.NumberFormat("es-MX", { maximumFractionDigits: 0 });
const compact = new Intl.NumberFormat("es-MX", { notation: "compact" });

const box =
  "flex h-56 items-center justify-center rounded-xl border border-dashed p-6 text-center text-muted-foreground";

/** Weekly volume (Σ kg × reps) of the last 12 weeks, filterable by muscle group. */
export function VolumeChart({ rows }: { rows: readonly VolumeRow[] }) {
  const [muscle, setMuscle] = useState<MuscleGroup>();
  // Weeks follow the browser's time zone: wait for it instead of guessing on the server.
  const today = useToday();
  if (!today) return <div className={box}>Cargando…</div>;

  const groups = musclesWithVolume(rows);
  if (groups.length === 0) {
    return (
      <p className={box}>
        Termina un entreno con sets con peso para ver tu volumen semanal.
      </p>
    );
  }
  const data = weeklyVolume(rows, { muscle });
  return (
    <div className="flex flex-col gap-3">
      <MuscleChips groups={groups} value={muscle} onChange={setMuscle} />
      <BarChart
        data={data}
        responsive
        style={{ width: "100%", height: 224 }}
        margin={{ top: 8, right: 8, bottom: 0, left: 0 }}
        role="img"
        aria-label="Volumen de entrenamiento por semana"
      >
        <CartesianGrid stroke="var(--border)" vertical={false} />
        <XAxis
          dataKey="label"
          tick={tick}
          tickLine={false}
          axisLine={false}
          minTickGap={8}
        />
        <YAxis
          tickFormatter={(value: number) => compact.format(value)}
          allowDecimals={false}
          tick={tick}
          tickLine={false}
          axisLine={false}
          width={44}
        />
        <Tooltip
          formatter={(value) => [`${kg.format(Number(value))} kg`, "Volumen"]}
          labelFormatter={(label) => `Semana del ${label}`}
          cursor={{ fill: "var(--muted)" }}
          contentStyle={{
            background: "var(--popover)",
            border: "1px solid var(--border)",
            borderRadius: 8,
            color: "var(--popover-foreground)",
          }}
          labelStyle={{ color: "var(--muted-foreground)" }}
        />
        <Bar
          dataKey="volumeKg"
          fill="var(--primary)"
          radius={[4, 4, 0, 0]}
          isAnimationActive={false}
        />
      </BarChart>
    </div>
  );
}
