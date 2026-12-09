# Phase 4 — Rutinas: Requirements

## Scope

Incluye:

- La pestaña **Entrenamientos** (`/entrenamientos`) pasa a ser la lista de rutinas del usuario: nombre, días y número de ejercicios. Conserva el enlace a "Ejercicios" y suma "Nueva rutina".
- Crear rutina (`/entrenamientos/rutinas/nueva`) y editarla (`/entrenamientos/rutinas/[id]`) con el mismo editor: nombre, días de la semana y ejercicios en orden.
- En el editor: agregar ejercicios con el `ExercisePicker` (Phase 3) dentro de una hoja inferior, reordenar con botones subir/bajar y quitar con ✕.
- Eliminar rutina desde la pantalla de edición, con confirmación en un diálogo.

No incluye: series/reps objetivo, notas por ejercicio, duplicar rutina, iniciar un entreno (Phase 5), compartir (Phase 14; `visibility` queda en `PRIVATE`), arrastrar para reordenar.

### Datos

Sin migración: `WorkoutTemplate` y `TemplateExercise` de la Phase 1 alcanzan.

| Campo                         | Origen                                                                |
| ----------------------------- | --------------------------------------------------------------------- |
| `WorkoutTemplate.name`        | Texto del usuario, 2–60 caracteres tras `trim` y colapsar espacios    |
| `WorkoutTemplate.daysOfWeek`  | 0 = domingo … 6 = sábado; únicos y ordenados; puede ir vacío          |
| `WorkoutTemplate.userId`      | El usuario autenticado (nunca del cliente)                            |
| `TemplateExercise.exerciseId` | Ejercicios visibles para el usuario (catálogo o propios), sin repetir |
| `TemplateExercise.position`   | 0…n-1 según el orden del editor                                       |

### Días

La UI muestra la semana de lunes a domingo con iniciales: **L M X J V S D** (botones de alternar ≥ 44px). En la lista se muestran igual, en ese orden ("L · X · V"); sin días: "Sin días fijos".

### Validación (Zod, en las Server Actions)

| Campo         | Regla                                                                                          |
| ------------- | ---------------------------------------------------------------------------------------------- |
| `name`        | 2–60 caracteres                                                                                |
| `daysOfWeek`  | Enteros 0–6, sin repetir (se ordenan al guardar)                                               |
| `exerciseIds` | UUIDs, 1–30, sin repetir; todos deben ser del catálogo o del usuario (se verifica en servidor) |

## Decisions

- **Solo lo que ya tiene el modelo**: sin series ni reps objetivo; en la Phase 5 el set se prellena con el anterior.
- **Editor en el cliente, guardado de una vez**: el estado (nombre, días, lista) vive en un Client Component y se envía con un `<form>` (inputs `days` y `exerciseIds` repetidos, en orden). Guardar crea o actualiza la rutina y **reemplaza** sus `TemplateExercise` en una transacción (`deleteMany` + `createMany`), lo que evita choques con `@@unique([templateId, position])`.
- **Propiedad en cada acción**: crear, editar y eliminar llaman `requireUser()`; editar/eliminar filtran por `id` **y** `userId` (otro usuario recibe "no encontrada"). Los `exerciseIds` se comprueban contra `userId IS NULL OR userId = <usuario>`.
- **Agregar ejercicios**: botón "Agregar ejercicio" abre una hoja inferior (shadcn `sheet`) con el `ExercisePicker` y `onSelect`; los ya agregados no se ofrecen (prop nueva `excludeIds`). Elegir uno lo agrega al final y cierra la hoja.
- **Reordenar**: botones ↑/↓ de 48px por fila (deshabilitados en los extremos) y ✕ para quitar. Sin dependencias nuevas.
- **Eliminar**: botón "Eliminar rutina" en la edición → shadcn `alert-dialog` ("¿Eliminar «Pierna»? No se puede deshacer."). Al eliminar vuelve a la lista. Las sesiones futuras que apunten a ella quedan con `templateId` nulo (`onDelete: SetNull`, ya en el schema).
- **Lista**: ordenada por nombre (`es`). Estado vacío: "Aún no tienes rutinas" + "Nueva rutina".
- **Nombres repetidos permitidos** entre rutinas del mismo usuario (el schema no lo restringe y no estorba).
- **Ruta dinámica con `cacheComponents`**: la página `[id]` pasa la promesa de `params` a un hijo dentro de `<Suspense>` (ver `node_modules/next/dist/docs/messages/blocking-route.md`); id inexistente o ajeno → `notFound()`.

## Context

- Componentes shadcn nuevos (en el stack aprobado): `sheet` y `alert-dialog` vía `pnpm dlx shadcn@latest add sheet alert-dialog` (estilo `base-nova`, Base UI).
- Patrones: `app/(app)/entrenamientos/ejercicios/actions.ts` (Zod + `useActionState` + `fieldErrors`), `components/exercise-form.tsx`, `lib/data/exercises.ts` (`server-only`), `lib/exercises/*` (lógica pura con tests).
- `ExercisePicker` gana `excludeIds?`; sin cambiar su uso en la página de Ejercicios.
- Copy en español, tuteo, breve. Mobile-first a 375px, targets ≥ 48px, acciones principales ("Guardar", "Nueva rutina") abajo al alcance del pulgar, tokens de shadcn (modo oscuro).
