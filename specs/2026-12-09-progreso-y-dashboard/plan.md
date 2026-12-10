# Phase 10 — Progreso y Dashboard: Plan

## 1. Lógica pura + tests

1. `lib/progress/volume.ts`: `weekStart(date)` (lunes local, `"YYYY-MM-DD"`), `weeklyVolume(rows, { now, weeks = 12, muscle? })` → `{ week, label, volumeKg }[]` del más antiguo al más reciente, semanas vacías en 0; `musclesWithVolume(rows)`.
2. `lib/progress/volume.spec.ts`: frontera domingo/lunes, semanas vacías, filtro por músculo, filas fuera de la ventana, decimales.

## 2. Datos (server-only)

1. `lib/data/progress.ts`: `listVolumeRows(userId, weeks = 12)` — sets de sesiones finalizadas en las últimas `weeks + 1` semanas, reducidos a una fila por sesión × grupo muscular.
2. `lib/data/weight.ts`: `getLatestWeight(userId)`.
3. `lib/data/prs.ts`: `listRecentPRs(userId, limit = 5)` sobre `getPRs`.
4. `lib/data/history.ts`: `getLastWorkout(userId)` (mismo resumen que el historial).

## 3. Componentes

1. `components/volume-chart.tsx` (`"use client"`): chips de músculo + `BarChart` con tokens del tema; estado vacío.
2. `components/dashboard.tsx`: tarjetas enlazadas (último entreno, peso, PRs) con estados vacíos; `components/nutrition-today-card.tsx` (`"use client"`) elige el registro de hoy.

## 4. Páginas

1. `app/(app)/progreso/page.tsx`: sección "Volumen semanal" en su propio Suspense.
2. `app/(app)/page.tsx`: dashboard en Suspense; borrar `components/coming-soon.tsx`.

## 5. Cierre

1. `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm format:check`, `pnpm dupes` y `validation.md`. Lo pendiente a `specs/qa-pendiente.md`. Marcar la Phase 10 en `roadmap.md`.
