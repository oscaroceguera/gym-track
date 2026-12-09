# Phase 6 — Cardio: Plan

## 1. Lógica pura + tests (`lib/cardio/`)

1. `types.ts`: `cardioTypeOrder`, `cardioTypeLabels` (como `muscle-groups.ts`).
2. `schema.ts`: `cardioInput` (Zod) — `id?` UUID, `sessionId?` UUID, `type` enum, `minutes` entero 1–1440 → `durationSec`, `distanceKm` opcional 0.01–999.99 (redondeo a 2 decimales), `calories` opcional 1–9999, `performedAt` opcional ISO (no futura con 5 min de margen, ≤ 1 año).
3. `format.ts`: `formatPace(type, durationSec, distanceKm)` (ritmo/velocidad según la tabla) y `formatCardio(c)` → "Correr · 30 min · 5 km · 6:00 /km · 300 kcal".
4. `*.spec.ts` para los tres.

## 2. Datos (server-only, `lib/data/cardio.ts`)

1. `saveCardio(userId, input)`: crea (con `sessionId` solo si la sesión es del usuario y está activa) o actualiza por `id` + `userId` (sin tocar `sessionId`; `performedAt` solo si es independiente). Devuelve si se guardó.
2. `getCardio(userId, id)` → valores (Decimal → number) o `null`.
3. `listRecentCardio(userId, 3)` → independientes (`sessionId` null), más recientes primero.
4. `deleteCardio(userId, id)`.
5. `lib/data/workouts.ts`: `getSession` incluye el cardio de la sesión; `finishSession` acepta set **o** cardio.

## 3. Server Actions (`app/(app)/entrenamientos/cardio/actions.ts`)

1. `saveCardioAction(prev, formData)`: Zod, `saveCardio`; independiente → `redirect("/entrenamientos")`; dentro del entreno → `refresh()` y estado `{ saved: true }` para cerrar la hoja.
2. `deleteCardioAction(id, redirectTo?)`: borra; independiente → redirect; entreno → `refresh()`.
3. Errores por campo en español (`fieldErrors`), error genérico "No encontramos ese cardio.".

## 4. Componentes

1. `components/cardio-form.tsx` (`"use client"`): chips de tipo, `StepperInput` de minutos, distancia, calorías, fecha (opcional por prop), "Guardar", y "Borrar" (con `ConfirmDialog`) en edición.
2. `components/local-date.tsx` (`"use client"`): fecha corta en la zona del navegador ("lun 8 dic").
3. `components/session-view.tsx`: sección "Cardio" con sus sesiones (tocar → hoja de edición) y botón "Agregar cardio" (hoja con `CardioForm`); `FinishButton` con el copy nuevo.

## 5. Páginas

1. `app/(app)/entrenamientos/cardio/nuevo/page.tsx`: formulario vacío con fecha.
2. `app/(app)/entrenamientos/cardio/[id]/page.tsx`: hijo en Suspense, `getCardio` o `notFound()`; si es de un entreno, igual se edita aquí (sin fecha).
3. `app/(app)/entrenamientos/page.tsx`: "Registrar cardio" y sección "Cardio reciente".

## 6. Cierre

1. `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm format:check`, `pnpm dupes` + `validation.md`; pendientes a `specs/qa-pendiente.md`; marcar la Phase 6 en `roadmap.md`.
