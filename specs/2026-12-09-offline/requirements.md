# Phase 12 — Offline: Requirements

## Scope

Incluye:

- **Cola de sets en IndexedDB**: crear, editar y borrar sets en un entreno **ya iniciado** se guarda primero en el teléfono (BD `gymtrack`, store `set-ops`) y luego se envía al servidor. Una entrada por set (`id` generado en el cliente); editar un set pendiente reemplaza su entrada y conserva su orden.
- **Sincronización idempotente** desde la página: al abrir la app, al volver la red (`online`), al volver a la pestaña (`visibilitychange`) y tras cada cambio en la cola. Una Server Action (`syncSetsAction`) aplica las operaciones en orden con el upsert por id que ya existe; reenviar lo mismo no duplica sets.
- **Mismo camino con y sin red**: guardar un set siempre pasa por la cola (cubre wifi inestable con `navigator.onLine` en true).
- **Indicador**: banner "Sin conexión" y contador "N sets pendientes de sincronizar" en las páginas de la app; marca en cada set pendiente dentro del entreno.
- **Finalizar** con sets pendientes: primero se intenta sincronizar; si siguen pendientes, mensaje "Hay sets sin sincronizar. Conéctate para finalizar."

No incluye: iniciar entreno, finalizar, agregar/quitar ejercicios ni cardio sin conexión (siguen requiriendo red); Background Sync del SW; guardar páginas con datos del usuario (recargar sin señal muestra `/offline`); `experimental.useOffline`.

| Campo de la op            | Tipo                               | Notas                                                                   |
| ------------------------- | ---------------------------------- | ----------------------------------------------------------------------- |
| `id`                      | uuid                               | id del set (cliente); clave de la entrada                               |
| `kind`                    | `"save" \| "delete"`               |                                                                         |
| `userId`                  | uuid                               | solo para filtrar en el cliente; el servidor usa su propio usuario      |
| `sessionId`, `exerciseId` | uuid                               |                                                                         |
| `values`                  | weightKg, reps, rpe?, rir?, notes? | solo en `save`                                                          |
| `seq`                     | número                             | orden de envío; se conserva al editar                                   |
| `rev`                     | número                             | cambia en cada edición; evita borrar una edición hecha durante el envío |

## Decisions

- **Sync desde la página, no Background Sync**: funciona en todos los navegadores (incluido iOS). La cola sobrevive en IndexedDB, así que si la pestaña se cierra, se envía la próxima vez que se abra la app con red.
- **Recargar sin señal → `/offline`**: se mantiene la decisión de la fase 11 de no guardar HTML con datos del usuario.
- **IndexedDB nativo, sin dependencias**: la lógica de la cola (coalescer, confirmar, mezclar con los sets del servidor) es pura y es la que se prueba con Vitest (entorno node).
- **Orden de sets**: el servidor asigna `position = max + 1` al insertar; enviar en orden de `seq` conserva el orden de registro.
- **Borrar un set pendiente** se envía como delete aunque el save quizá no llegó: `deleteSet` es idempotente.
- **Varias cuentas en el mismo teléfono**: cada op guarda el `userId`; solo se envían las de la cuenta actual. El servidor nunca acepta `userId` del cliente.
- **Rechazos** (datos inválidos o el entreno ya no está activo): se quitan de la cola y se avisa; los errores de red dejan la cola intacta.
- **Sin `experimental.useOffline`**: deja las Server Actions esperando en vez de fallar, lo que chocaría con la cola.

## Context

- Base existente: `components/set-form.tsx` ya genera el id con `crypto.randomUUID()`; `saveSet`/`deleteSet` en `lib/data/workouts.ts` ya son idempotentes; `setInput` en `lib/workouts/schema.ts`; `prefillSet` en `lib/workouts/prefill.ts`.
- Guía de Next: `node_modules/next/dist/docs/app/guides/offline-support.md`.
- Copy en español, tuteo, breve. Mobile-first a 375px, targets ≥ 44px, tokens de shadcn (modo oscuro); el banner no tapa la barra inferior.
