# Phase 8 — Peso corporal y nutrición: Plan

## 1. Lógica pura + tests

1. `lib/dates.ts`: mover `toDateInput` desde `lib/cardio/dates.ts` (actualizar `cardio-form.tsx` y su spec). Agregar `dayToDate("YYYY-MM-DD")` (medianoche UTC), `dateToDay(Date)` y `formatDay(day)` ("mié 9 de dic", formateado en UTC).
2. `lib/dates.ts`: esquema Zod `dayInput(now)` con formato válido, no más de 1 día después de hoy (UTC) y no más de 1 año atrás.
3. `lib/weight/schema.ts`: `weightInput(now)` con `date` y `weightKg` (20–400, 2 decimales).
4. `lib/nutrition/schema.ts`: `nutritionInput(now)` con `date`, `calories`, `proteinG`, y `carbsG`/`fatG` opcionales (vacío → `undefined`). Reutilizar el helper `optional` (moverlo a un lugar compartido si se usa en tres sitios).
5. `lib/weight/series.ts`: `toWeightSeries(logs)` ordena por fecha ascendente y devuelve `{ day, label, kg }[]`.
6. `*.spec.ts` para todo lo anterior.

## 2. Datos (server-only)

1. `lib/data/weight.ts`: `saveWeight(userId, input)` (upsert por `userId_date`), `listWeight(userId)` (todo, en orden de fecha, Decimal → number, `date` → `"YYYY-MM-DD"`), `deleteWeight(userId, day)`.
2. `lib/data/nutrition.ts`: `saveNutrition` (upsert), `listNutrition(userId, days = 30)` (más recientes primero), `deleteNutrition(userId, day)`.

## 3. Server Actions

1. `app/(app)/progreso/actions.ts`: `saveWeightAction(prev, formData)` y `deleteWeightAction(day)`, con `requireUser()`, Zod y `refresh()`. Errores por campo en español.
2. `app/(app)/nutricion/actions.ts`: `saveNutritionAction` y `deleteNutritionAction`, con el mismo patrón.

## 4. Componentes

1. Instalar Recharts (`pnpm add recharts`) y cargar el skill `recharts`.
2. `components/weight-form.tsx` (`"use client"`): fecha (hoy por defecto) y peso. Precarga el registro de la fecha elegida, el botón dice "Guardar" o "Actualizar" y hay un "Borrar" con `ConfirmDialog` si el registro existe.
3. `components/weight-chart.tsx` (`"use client"`): `LineChart` responsivo con colores de los tokens del tema. Con menos de 2 puntos muestra el mensaje vacío.
4. `components/nutrition-form.tsx` (`"use client"`): fecha, calorías, proteína, carbs y grasas, con la misma precarga y borrado.
5. `components/nutrition-today.tsx` (`"use client"`): resumen de hoy calculado con la fecha del navegador.
6. Listas de registros recientes: tocar uno pone su fecha en el formulario (estado compartido en un pequeño wrapper cliente por página).

## 5. Páginas

1. `app/(app)/progreso/page.tsx`: hijo en Suspense con `listWeight` y sección "Peso corporal" (formulario, gráfica y lista de los últimos 10).
2. `app/(app)/nutricion/page.tsx`: hijo en Suspense con `listNutrition` (resumen de hoy, formulario y lista de los últimos 7 días).

## 6. Cierre

1. `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm format:check` y `pnpm dupes`, más `validation.md`. Lo pendiente va a `specs/qa-pendiente.md`. Marcar la Phase 8 en `roadmap.md`.
