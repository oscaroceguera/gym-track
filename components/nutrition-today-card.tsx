"use client";

import { EmptyCard, LinkCard } from "@/components/dashboard-cards";
import { useToday } from "@/components/daily-log";
import { nutritionSummary } from "@/components/nutrition-tracker";
import type { NutritionEntry } from "@/lib/data/nutrition";

/** Today's log, picked with the browser's date (the server can't know it). */
export function NutritionTodayCard({
  entries,
}: {
  entries: readonly NutritionEntry[];
}) {
  const today = useToday();
  if (!today) {
    return <div className="h-14 rounded-xl border" aria-busy="true" />;
  }
  const entry = entries.find((e) => e.day === today);
  if (!entry) {
    return (
      <EmptyCard
        message="Aún no registras nada hoy."
        action="Registrar nutrición"
        href="/nutricion"
      />
    );
  }
  return (
    <LinkCard href="/nutricion">
      <span className="font-medium">{nutritionSummary(entry)}</span>
    </LinkCard>
  );
}
