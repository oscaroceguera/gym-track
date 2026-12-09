import * as z from "zod";

/** Trims and collapses inner whitespace; keeps case and accents as typed. */
export function cleanName(name: string): string {
  return name.replace(/\s+/g, " ").trim();
}

/** A user-typed name (exercise, routine): cleaned, 2–60 characters. */
export const nameField = z
  .string()
  .transform(cleanName)
  .pipe(
    z
      .string()
      .min(2, "Usa al menos 2 caracteres.")
      .max(60, "Usa máximo 60 caracteres."),
  );
