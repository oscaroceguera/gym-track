# Phase 7 — Historial y PRs: Requirements

## Scope

Incluye:

- **Historial** (`/entrenamientos/historial`, enlazado desde Entrenamientos): una sola lista, más reciente primero, con entrenos **terminados** y cardio **independiente**. 20 por página con "Ver más" (`?pagina=N`).
  - Tarjeta de entreno: nombre (rutina o "Entreno libre"), fecha, duración, "N ejercicios · M sets", cardio si tiene, e insignia "2 PRs" si los hay. Enlaza al detalle.
  - Tarjeta de cardio: resumen (`formatCardio`) y fecha. Enlaza a su edición (Phase 6).
- **Detalle del entreno** (`/entrenamientos/historial/[id]`): nombre, fecha, duración; ejercicios con sus sets (insignia de PR en cada set que lo sea); cardio del entreno (enlazado a su edición). **Borrar entreno** con confirmación → vuelve al historial.
- **Detección de PRs** calculada al vuelo desde los sets (lógica pura con tests).
- **Insignia de PR** en los sets del entreno activo y del detalle.
- Abrir un entreno terminado en `/entrenamientos/sesiones/[id]` redirige a su detalle en el historial (antes iba a la lista).

No incluye: editar sets de entrenos pasados, filtros o búsqueda en el historial, gráficas (Phase 10), aviso o animación al lograr un PR, PRs de cardio.

### Definición de PR

Para cada ejercicio, se recorren **todos** los sets del usuario en orden cronológico (inicio del entreno, luego posición del set). Un set es PR si supera **estrictamente** lo mejor de los sets anteriores en:

| Tipo         | Métrica                                                    | Insignia  |
| ------------ | ---------------------------------------------------------- | --------- |
| Peso         | `weightKg`                                                 | "PR peso" |
| 1RM estimado | Epley: `weightKg × (1 + reps / 30)`; con 1 rep, `weightKg` | "PR 1RM"  |

- El **primer set** de un ejercicio nunca es PR (no hay nada que superar).
- Si supera ambos, se muestra "PR peso".
- Los sets anteriores del **mismo** entreno cuentan (dos PRs seguidos en un entreno son posibles).
- Al editar o borrar sets, los PRs se recalculan solos (no se guardan flags).
- Un entreno descartado o borrado deja de contar.

## Decisions

- **Sin migración**: todo sale de `WorkoutSession`, `Set` y `CardioSession`.
- **PRs al vuelo**: una consulta trae peso, reps y orden de los sets del usuario para los ejercicios necesarios; `detectPRs` (pura) devuelve el tipo de PR por set. En la lista del historial se calcula sobre todos los ejercicios del usuario para contar PRs por entreno. Para pocos usuarios con años de datos alcanza; si se vuelve lento se puede cachear después.
- **Paginación por offset**: se piden `pagina × 20` de cada fuente (entrenos y cardio), se mezclan por fecha y se corta la página. Sencillo y correcto para este volumen.
- **Borrar entreno terminado**: la acción existente de descartar se generaliza a `deleteSession` (cualquier entreno del usuario); sets y cardio se borran en cascada.
- **Duración**: `endedAt − startedAt`, "45 min" o "1 h 05 min" (lógica pura con tests).
- **Fechas** con `LocalDate` (zona del navegador).
- **Propiedad**: cada página y acción llama `requireUser()` y filtra por `userId`; un entreno ajeno, inexistente o activo en `/historial/[id]` → `notFound()` (activo: redirige a su pantalla de entreno).
- Si la rutina de un entreno se borró (`templateId` nulo), se muestra "Entreno libre".

## Context

- Patrones: `lib/data/workouts.ts`, `lib/data/cardio.ts`, `components/session-view.tsx`, `components/confirm-dialog.tsx`, `components/local-date.tsx`, `lib/workouts/format.ts` (`formatSet`), `lib/cardio/format.ts`.
- Sin dependencias ni componentes shadcn nuevos.
- Copy en español, tuteo, breve. Mobile-first a 375px, targets ≥ 48px, tokens de shadcn (modo oscuro).
- Lo que no se pueda probar a mano va a `specs/qa-pendiente.md`.
