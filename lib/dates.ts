import * as z from "zod";

const DAY_MS = 24 * 60 * 60 * 1000;
const YEAR_MS = 366 * DAY_MS;

/** "YYYY-MM-DD" of the date in the browser's time zone (for <input type="date">). */
export function toDateInput(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** A calendar day ("YYYY-MM-DD") as a `@db.Date` value: midnight UTC. */
export function dayToDate(day: string): Date {
  return new Date(`${day}T00:00:00.000Z`);
}

/** A `@db.Date` value back to its calendar day. */
export function dateToDay(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** "mié 9 de dic" (or "9 dic" without weekday), the same in every time zone. */
export function formatDay(day: string, { weekday = true } = {}): string {
  return dayToDate(day).toLocaleDateString("es-MX", {
    ...(weekday && { weekday: "short" }),
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
}

/** Whether the value is a real calendar day as "YYYY-MM-DD". */
export function isDay(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const date = dayToDate(value);
  return !Number.isNaN(date.getTime()) && dateToDay(date) === value;
}

/**
 * A day picked in the browser. The server can't know the user's "today", so it allows
 * one day past its own (UTC) today, and up to a year back. `now` is injectable for tests.
 */
export const dayInput = (now = () => Date.now()) =>
  z
    .string("Elige una fecha válida.")
    .refine(isDay, { error: "Elige una fecha válida.", abort: true })
    .refine(
      (day) => day <= dateToDay(new Date(now() + DAY_MS)),
      "La fecha no puede ser futura.",
    )
    .refine(
      (day) => day >= dateToDay(new Date(now() - YEAR_MS)),
      "Usa una fecha del último año.",
    );
