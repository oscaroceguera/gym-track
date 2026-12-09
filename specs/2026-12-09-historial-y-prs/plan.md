# Phase 7 — Historial y PRs: Plan

## 1. Lógica pura + tests

1. `lib/workouts/prs.ts`: `estimatedOneRepMax(weightKg, reps)` y `detectPRs(sets)` → `Map<setId, "weight" | "e1rm">` (sets en orden cronológico, agrupados por ejercicio).
2. `lib/workouts/duration.ts`: `formatDuration(startedAt, endedAt)` → "45 min" / "1 h 05 min".
3. `lib/workouts/history.ts`: `mergeHistory(workouts, cardio, page, pageSize)` → página mezclada por fecha + `hasMore`.
4. `*.spec.ts` para los tres.

## 2. Datos (server-only)

1. `lib/data/prs.ts`: `getPRs(userId, exerciseIds?)` → consulta ordenada + `detectPRs`; devuelve también `sessionId` por set para contar por entreno.
2. `lib/data/workouts.ts`: los sets de `getSession` llevan `pr`; `discardSession` → `deleteSession` (cualquier entreno del usuario).
3. `lib/data/history.ts`: `listHistory(userId, page)` (entrenos terminados + cardio independiente, con conteos y PRs) y `getFinishedSession(userId, id)` (detalle con sets, PRs, cardio, duración; `"active"` si sigue abierto).

## 3. Acciones

1. `deleteSessionAction(id, redirectTo)` en `sesiones/actions.ts` (reemplaza `discardSessionAction`): descartar → `/entrenamientos`; borrar del historial → `/entrenamientos/historial`.

## 4. Componentes

1. `components/pr-badge.tsx`: insignia "PR peso" / "PR 1RM" (tokens de shadcn).
2. `components/session-view.tsx`: insignia en los sets.

## 5. Páginas

1. `app/(app)/entrenamientos/historial/page.tsx`: lista + "Ver más"; estado vacío "Aún no tienes entrenos terminados."
2. `app/(app)/entrenamientos/historial/[id]/page.tsx`: detalle + borrar.
3. `app/(app)/entrenamientos/page.tsx`: enlace "Historial".
4. `app/(app)/entrenamientos/sesiones/[id]/page.tsx`: terminado → redirige al detalle.

## 6. Cierre

1. `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm format:check`, `pnpm dupes` + `validation.md`; pendientes a `specs/qa-pendiente.md`; marcar la Phase 7 en `roadmap.md`.
