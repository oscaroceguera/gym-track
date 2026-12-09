# Phase 5 — Entrenamiento de pesas: Plan

## 1. Migración

1. `prisma/schema.prisma`: modelo `SessionExercise` (relaciones con `WorkoutSession` en cascada y `Exercise` con `NoAction`; `@@unique([sessionId, exerciseId])`, `@@index([sessionId, position])`).
2. Migración `*_session_exercises` (SQL de `prisma migrate diff`, sin `CREATE SCHEMA`) + `ALTER TABLE "SessionExercise" ENABLE ROW LEVEL SECURITY` sin políticas, como las demás tablas, + índice único parcial `WorkoutSession_active_key`.
3. `pnpm db:migrate` / `pnpm db:generate`.

## 2. Lógica pura + tests (`lib/workouts/`)

1. `schema.ts`: `setInput` (Zod) — `id` UUID, `sessionId` UUID, `exerciseId` UUID, `weightKg` 0–9999.99, `reps` entero 1–999, `rpe` opcional 1–10 paso 0.5, `rir` opcional entero 0–10, `notes` opcional ≤ 200 (vacío → `undefined`).
2. `prefill.ts`: `prefillSet(sessionSets, lastFinishedFirstSet)` → valores del siguiente set según las reglas de `requirements.md`.
3. `stepper.ts`: `step(value, delta, { min, max })` (redondeo a 2 decimales, límites).
4. `format.ts`: `formatSet(set)` → "60 kg × 8" (+ " · RPE 8" / " · RIR 2" si hay).
5. `*.spec.ts` para los cuatro.

## 3. Datos (server-only, `lib/data/workouts.ts`)

1. `getActiveSession(userId)` → `{ id } | null`.
2. `startSession(userId, templateId?)` → en transacción: si ya hay activa, devuelve su id; si `templateId`, verifica que es del usuario y copia sus ejercicios a `SessionExercise`. Devuelve id (o `null` si la rutina no es suya).
3. `getSession(userId, id)` → sesión activa con ejercicios en orden, sus sets (Decimal → number) y el prellenado histórico por ejercicio; `null` si no existe/ajena; `{ ended: true }` si está finalizada.
4. `addSessionExercise(userId, sessionId, exerciseId)` / `removeSessionExercise(...)` (borra sus sets en la misma transacción).
5. `saveSet(userId, input)` → crea o, si el id ya es del usuario, actualiza (idempotente); calcula `position`. `deleteSet(userId, id)`.
6. `finishSession(userId, id)` (falla sin sets) y `discardSession(userId, id)`.
7. Todas las escrituras exigen sesión del usuario con `endedAt` nulo.

## 4. Server Actions (`app/(app)/entrenamientos/sesiones/actions.ts`)

1. `startSessionAction(templateId?)` → `redirect` a la sesión.
2. `addExerciseAction`, `removeExerciseAction`, `saveSetAction(prev, formData)`, `deleteSetAction`, `finishSessionAction`, `discardSessionAction`. Cada una: `requireUser()`, Zod, `areExercisesVisible` donde aplique, `revalidatePath`/`refresh` de la sesión, mensajes en español.

## 5. Componentes

1. `components/stepper-input.tsx` (`"use client"`): input numérico con −/+ de 48px y `aria-label`.
2. `components/set-form.tsx` (`"use client"`): peso, reps, "Más" (RPE, RIR, notas), id del cliente, modo edición/borrar; `useActionState`; errores con `aria-live`.
3. `components/session-exercise.tsx`: nombre, sets guardados (tocables), `SetForm`, quitar ejercicio (con `alert-dialog` si tiene sets).
4. `components/session-actions.tsx`: "Agregar ejercicio" (hoja + `ExercisePicker` con `excludeIds`), "Finalizar", "Descartar" (`alert-dialog`).
5. Extraer el `alert-dialog` de confirmación si `delete-template-button.tsx` y los nuevos se duplican (lo pide `pnpm dupes`).

## 6. Páginas

1. `app/(app)/entrenamientos/page.tsx`: banner "Entreno en curso · Continuar"; botón "Empezar" por rutina; "Entreno libre" como botón fijo y "Nueva rutina" secundario.
2. `app/(app)/entrenamientos/sesiones/[id]/page.tsx`: hijo en Suspense que espera `params`; `notFound()` si no existe/ajena; finalizada → `redirect("/entrenamientos")`.

## 7. Docs y cierre

1. `AGENTS.md`: mencionar `SessionExercise` si cambia algo descrito (glosario).
2. `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm format:check`, `pnpm dupes` + `validation.md`; marcar la Phase 5 en `roadmap.md`.
