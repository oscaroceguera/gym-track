# Phase 6 — Cardio: Requirements

## Scope

Incluye:

- **Cardio independiente**: botón "Registrar cardio" en `/entrenamientos` → `/entrenamientos/cardio/nuevo`. Se guarda con fecha (hoy por defecto, editable).
- **Cardio dentro del entreno**: botón "Agregar cardio" en el entreno activo → hoja inferior con el mismo formulario. Se guarda ligado a la sesión (`sessionId`) con la hora actual.
- **Editar y borrar** una sesión de cardio: dentro del entreno, tocándola (abre la hoja); la independiente, en `/entrenamientos/cardio/[id]`.
- **"Cardio reciente"** en `/entrenamientos`: las últimas 3 sesiones independientes (fecha + resumen), enlazadas a su edición. Es la forma mínima de llegar a editar/borrar una sesión independiente; el historial completo es de la Phase 7.
- **Resumen** de cada sesión: "Correr · 30 min · 5 km · 6:00 /km · 300 kcal" (ritmo o velocidad según el tipo, solo si hay distancia).
- **Finalizar entreno** acepta un entreno con solo cardio (antes exigía al menos un set).

No incluye: historial completo (Phase 7), cardio en dashboard o gráficas (Phase 10), offline (Phase 12), frecuencia cardiaca, segundos en la duración, unidades distintas de km.

### Datos

Sin migración: `CardioSession` (Phase 1) alcanza.

| Campo         | Regla                                                                                         |
| ------------- | --------------------------------------------------------------------------------------------- |
| `id`          | UUID generado en el cliente; reenviar el mismo id actualiza, no duplica (doble tap, Phase 12) |
| `type`        | Enum `CardioType`, obligatorio                                                                |
| `durationSec` | Se captura en minutos enteros 1–1440; se guarda × 60                                          |
| `distanceKm`  | Opcional, 0.01–999.99 km (2 decimales)                                                        |
| `calories`    | Opcional, entero 1–9999                                                                       |
| `performedAt` | Independiente: fecha elegida (no futura); dentro del entreno: `now()` al crearla              |
| `sessionId`   | Solo si se agrega desde un entreno **activo** del usuario; editar no la cambia                |
| `userId`      | Usuario autenticado                                                                           |

### Etiquetas y ritmo

| Tipo         | Etiqueta   | Con distancia muestra |
| ------------ | ---------- | --------------------- |
| `RUN`        | Correr     | ritmo `m:ss /km`      |
| `WALK`       | Caminar    | ritmo `m:ss /km`      |
| `BIKE`       | Bici       | velocidad `xx.x km/h` |
| `ROW`        | Remo       | ritmo `m:ss /500 m`   |
| `SWIM`       | Nadar      | ritmo `m:ss /100 m`   |
| `ELLIPTICAL` | Elíptica   | —                     |
| `STAIRS`     | Escaladora | —                     |
| `OTHER`      | Otro       | —                     |

## Decisions

- **Duración en minutos con −/+** (reusa `StepperInput`, paso 5, mínimo 1). Distancia y calorías: inputs numéricos simples, opcionales.
- **Tipo**: chips de selección (≥ 44px), como los grupos musculares del picker.
- **Fecha (solo independiente)**: `<input type="date">`, hoy por defecto. El cliente envía `performedAt` como ISO: si la fecha es hoy, la hora actual; si es otro día, mediodía local de ese día (evita saltos de día por zona horaria). El servidor rechaza fechas futuras (con 5 min de margen) y de hace más de un año.
- **Fechas en pantalla** se formatean en el cliente (zona horaria del navegador).
- **Un formulario, dos lugares**: `CardioForm` sirve en la página (independiente) y en la hoja (entreno); en la hoja no muestra la fecha.
- **Propiedad**: cada acción llama `requireUser()`; leer/editar/borrar filtran por `id` + `userId`; crear con `sessionId` exige que la sesión sea del usuario y esté activa; el cardio de un entreno finalizado no se edita desde el entreno (Phase 7 decide el historial).
- **Finalizar**: un entreno se puede finalizar con al menos un set **o** un cardio; error: "Registra al menos un set o cardio, o descarta el entreno." Descartar borra también su cardio (`onDelete: Cascade`, ya en el schema).
- **Rutas dinámicas con `cacheComponents`**: mismo patrón que `rutinas/[id]` y `sesiones/[id]`; id inexistente o ajeno → `notFound()`.

## Context

- Patrones: `lib/data/workouts.ts` (server-only, Decimal → number), `app/(app)/entrenamientos/sesiones/actions.ts` (Zod, `refresh()`), `components/set-form.tsx`, `components/stepper-input.tsx`, `components/confirm-dialog.tsx`, `components/exercise-picker-sheet.tsx` (hoja), `lib/exercises/muscle-groups.ts` (etiquetas de enum).
- Sin dependencias ni componentes shadcn nuevos.
- Copy en español, tuteo, breve. Mobile-first a 375px, targets ≥ 48px, "Guardar" al alcance del pulgar, tokens de shadcn (modo oscuro).
- Lo que no se pueda probar a mano va a `specs/qa-pendiente.md`.
