"use client";

/** A short date ("mar, 9 dic") in the browser's time zone, not the server's. */
export function LocalDate({ date }: { date: Date }) {
  return (
    <time dateTime={date.toISOString()} suppressHydrationWarning>
      {date.toLocaleDateString("es-MX", {
        weekday: "short",
        day: "numeric",
        month: "short",
      })}
    </time>
  );
}
