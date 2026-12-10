"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { WeightEntry } from "@/lib/data/weight";
import { toWeightSeries } from "@/lib/weight/series";

const tick = { fill: "var(--muted-foreground)", fontSize: 12 };
const kg = (value: number) => `${value} kg`;

/** Body weight over time; theme tokens keep it readable in dark mode. */
export function WeightChart({ entries }: { entries: readonly WeightEntry[] }) {
  if (entries.length < 2) {
    return (
      <p className="flex h-48 items-center justify-center rounded-xl border border-dashed p-6 text-center text-muted-foreground">
        Registra tu peso al menos dos días para ver la gráfica.
      </p>
    );
  }
  return (
    <LineChart
      data={toWeightSeries(entries)}
      responsive
      style={{ width: "100%", height: 224 }}
      margin={{ top: 8, right: 8, bottom: 0, left: 0 }}
      role="img"
      aria-label="Evolución del peso corporal"
    >
      <CartesianGrid stroke="var(--border)" vertical={false} />
      <XAxis
        dataKey="label"
        tick={tick}
        tickLine={false}
        axisLine={false}
        minTickGap={16}
      />
      <YAxis
        // Whole-kg bounds and ticks, so labels match where the points sit.
        domain={[
          (min: number) => Math.floor(min) - 1,
          (max: number) => Math.ceil(max) + 1,
        ]}
        allowDecimals={false}
        tick={tick}
        tickLine={false}
        axisLine={false}
        width={36}
      />
      <Tooltip
        formatter={(value) => [kg(Number(value)), "Peso"]}
        contentStyle={{
          background: "var(--popover)",
          border: "1px solid var(--border)",
          borderRadius: 8,
          color: "var(--popover-foreground)",
        }}
        labelStyle={{ color: "var(--muted-foreground)" }}
      />
      <Line
        type="monotone"
        dataKey="weightKg"
        stroke="var(--primary)"
        strokeWidth={2}
        dot={{ r: 3, fill: "var(--primary)" }}
        isAnimationActive={false}
      />
    </LineChart>
  );
}
