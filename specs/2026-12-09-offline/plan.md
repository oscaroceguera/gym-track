# Phase 12 — Offline: Plan

## 1. Lógica de la cola (pura)

1. `lib/offline/queue.ts`: tipo `SetOp`; `upsertOp` (una op por id, conserva `seq`, sube `rev`); `settle` (quita las confirmadas cuya `rev` no cambió, devuelve las rechazadas); `mergeSets` (sets del servidor + pendientes − borrados, marcados `pending`).
2. `lib/offline/queue.spec.ts`.

## 2. Almacenamiento en el cliente

1. `lib/offline/store.ts`: IndexedDB nativo (`gymtrack` / `set-ops`), snapshot en memoria con `subscribe` para `useSyncExternalStore`; recarga al volver a la pestaña.
2. Hooks `usePendingOps(userId)` y `useOnline()`.

## 3. Sincronización

1. `syncSetsAction(ops)` en `app/(app)/entrenamientos/sesiones/actions.ts`: `requireUser`, Zod (reutiliza `setInput`, máx. 100 ops), aplica en orden con `saveSet`/`deleteSet`, devuelve estado por op, `refresh()` una vez.
2. `lib/offline/sync.ts`: `flush(userId)` de un solo vuelo; error de red → se queda todo; respuesta → `settle`.
3. `components/offline-sync.tsx` en `app/(app)/layout.tsx` (con el usuario del servidor, dentro de `<Suspense>`): disparadores y banner/contador.

## 4. UI del entreno

1. `components/set-form.tsx`: validar en el cliente con `setInput`, encolar, `flush`. Borrar set → encolar delete.
2. `components/session-view.tsx`: `mergeSets` por ejercicio, prefill desde los sets mezclados, marca de pendiente; PRs solo en sets sincronizados.
3. Finalizar: `flush` primero; si quedan pendientes, mensaje. Descartar entreno / quitar ejercicio → borrar sus ops.
4. Quitar `saveSetAction`/`deleteSetAction` (sin uso); comentario de `public/sw.js`.

## 5. Cierre

1. `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm format:check`, `pnpm dupes` y `validation.md` (con `pnpm build && pnpm start`).
2. `AGENTS.md` (offline), roadmap y `specs/qa-pendiente.md`.
