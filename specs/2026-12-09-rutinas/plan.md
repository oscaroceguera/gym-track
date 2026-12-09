# Phase 4 — Rutinas: Plan

## 1. Lógica pura + tests

1. `lib/templates/days.ts`: `weekDays` (orden lunes→domingo con `{ value, initial, label }`: 1 L Lunes … 0 D Domingo) y `formatDays(days)` → "L · X · V" o "Sin días fijos".
2. `lib/templates/order.ts`: `moveItem(list, index, delta)` (devuelve copia; fuera de rango = sin cambios).
3. `lib/templates/schema.ts`: `templateInput` (Zod) con `name` limpio 2–60 (reusar `cleanExerciseName` → renombrar a un helper común si encaja), `daysOfWeek` 0–6 únicos y ordenados, `exerciseIds` UUID 1–30 únicos.
4. `lib/templates/*.spec.ts`: días (orden, vacío), `moveItem` (arriba, abajo, extremos), Zod (límites, repetidos, día 7, UUID inválido, lista vacía).

## 2. Datos (server-only)

1. `lib/data/templates.ts`:
   - `listTemplates(userId)` → `{ id, name, daysOfWeek, exerciseCount }[]` ordenado por nombre.
   - `getTemplate(userId, id)` → rutina con ejercicios en orden (`id`, `name`, `muscleGroup`, `own`) o `null`.
   - `saveTemplate(userId, input, id?)` → en `db.$transaction`: crea o actualiza (con `updateMany` por `id` + `userId`; 0 filas → `null`), `deleteMany` de sus ejercicios y `createMany` con posiciones. Devuelve el id.
   - `deleteTemplate(userId, id)` → `deleteMany` por `id` + `userId`; devuelve si borró.
2. `lib/data/exercises.ts`: `countVisibleExercises(userId, ids)` (o similar) para verificar que todos los `exerciseIds` son del catálogo o del usuario.

## 3. Server Actions

1. `app/(app)/entrenamientos/rutinas/actions.ts`:
   - `saveTemplateAction(prev, formData)`: `requireUser()`, lee `id?`, `name`, `days[]`, `exerciseIds[]`; Zod; verifica ejercicios visibles; `saveTemplate`; rutina ajena/inexistente → error "No encontramos esa rutina."; `redirect("/entrenamientos")`.
   - `deleteTemplateAction(id)`: `requireUser()`, valida UUID, `deleteTemplate`, `redirect("/entrenamientos")`.
   - Estado de vuelta: `{ values, fieldErrors: { name, daysOfWeek, exerciseIds }, error }`.

## 4. Componentes

1. `pnpm dlx shadcn@latest add sheet alert-dialog`.
2. `components/exercise-picker.tsx`: prop `excludeIds?: string[]`.
3. `components/template-editor.tsx` (`"use client"`): nombre, toggles de días (`aria-pressed`), lista de ejercicios con ↑/↓/✕ (con `aria-label` "Subir Press de banca"…), botón "Agregar ejercicio" + `Sheet` con el picker, inputs ocultos en orden, errores con `aria-live`, "Guardar" abajo. Recibe `exercises` (catálogo + propios) y la rutina inicial opcional.
4. `components/delete-template-button.tsx` (`"use client"`): `AlertDialog` + form con `deleteTemplateAction`.

## 5. Páginas

1. `app/(app)/entrenamientos/page.tsx`: lista de rutinas (`listTemplates`) dentro de Suspense: tarjeta por rutina (nombre, `formatDays`, "N ejercicios") que enlaza a la edición; estado vacío; enlace "Ejercicios"; botón fijo "Nueva rutina". Quitar `ComingSoon`.
2. `app/(app)/entrenamientos/rutinas/nueva/page.tsx`: carga `listExercises` y pinta el editor vacío.
3. `app/(app)/entrenamientos/rutinas/[id]/page.tsx`: hijo en Suspense que espera `params`, `getTemplate` (o `notFound()`), editor con la rutina + botón eliminar.

## 6. Docs y cierre

1. `AGENTS.md` solo si cambia algo de lo descrito (p. ej. patrón de rutas dinámicas con `cacheComponents`).
2. `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm format:check`, `pnpm dupes` + `validation.md`; marcar la Phase 4 en `roadmap.md`.
