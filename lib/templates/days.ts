/** Week as shown in the UI: Monday first. `value` is stored (0 = Sunday … 6 = Saturday). */
export const weekDays = [
  { value: 1, initial: "L", label: "Lunes" },
  { value: 2, initial: "M", label: "Martes" },
  { value: 3, initial: "X", label: "Miércoles" },
  { value: 4, initial: "J", label: "Jueves" },
  { value: 5, initial: "V", label: "Viernes" },
  { value: 6, initial: "S", label: "Sábado" },
  { value: 0, initial: "D", label: "Domingo" },
] as const;

/** "L · X · V" in Monday-first order, or "Sin días fijos". */
export function formatDays(days: number[]): string {
  const initials = weekDays
    .filter((day) => days.includes(day.value))
    .map((day) => day.initial);
  return initials.length > 0 ? initials.join(" · ") : "Sin días fijos";
}
