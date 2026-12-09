# Phase 5 — Entrenamiento de pesas: Requirements

## Scope

Incluye:

- **Iniciar entreno** desde una rutina (botón "Empezar" en cada rutina de `/entrenamientos`) o desde cero ("Entreno libre"). Al empezar desde rutina, el entreno arranca con sus ejercicios en orden.
- **Un entreno activo a la vez** (`WorkoutSession` con `endedAt` nulo). Si hay uno abierto, `/entrenamientos` muestra arriba "Entreno en curso · Continuar" y "Empezar"/"Entreno libre" llevan a ese entreno en vez de crear otro.
- **Pantalla del entreno** (`/entrenamientos/sesiones/[id]`): lista de ejercicios; por cada uno, sus sets guardados ("1 · 60 kg × 8") y un formulario para el siguiente set.
- **Registrar set**: peso (kg) y reps con botones −/+ grandes, prellenados; sección plegada "Más" con RPE, RIR y notas (opcionales). Un tap en "Guardar set".
- **Editar y borrar un set** ya guardado (tocar el set lo abre en el formulario; borrar desde ahí).
- **Agregar ejercicio** (hoja inferior con `ExercisePicker`, excluyendo los ya presentes) y **quitar ejercicio** (si tiene sets, confirma: se borran sus sets).
- **Finalizar entreno** (pone `endedAt`; exige al menos un set) y **descartar entreno** (borra la sesión y sus sets, con confirmación).

No incluye: temporizador de descanso, cardio (Phase 6), historial y PRs (Phase 7), notas del entreno, reordenar ejercicios dentro del entreno, cambiar de unidad (solo kg), offline (Phase 12; pero los sets ya usan id del cliente).

### Datos

Migración nueva: **`SessionExercise`** (`id`, `sessionId`, `exerciseId`, `position`, `@@unique([sessionId, exerciseId])`, `onDelete: Cascade` desde la sesión, `NoAction` hacia el ejercicio). El schema actual no guarda qué ejercicios tiene un entreno sin sets: sin esta tabla, un ejercicio recién agregado (o los de la rutina) se perdería al recargar, y editar la rutina a mitad del entreno cambiaría el entreno. La migración también habilita RLS en la tabla sin políticas (como `20261208120100_enable_rls`), agrega el índice único parcial `WorkoutSession_active_key` (un entreno activo por usuario, evita dos entrenos por doble tap en "Empezar") y no toca esquemas.

| Campo                       | Origen / regla                                                                       |
| --------------------------- | ------------------------------------------------------------------------------------ |
| `WorkoutSession.userId`     | Usuario autenticado                                                                  |
| `WorkoutSession.templateId` | Rutina del usuario o nulo (entreno libre)                                            |
| `WorkoutSession.endedAt`    | Nulo mientras está activo; `now()` al finalizar                                      |
| `SessionExercise.position`  | Al empezar: orden de la rutina; al agregar: al final                                 |
| `Set.id`                    | UUID generado en el cliente (`crypto.randomUUID()`); reenviar el mismo id no duplica |
| `Set.position`              | Servidor: siguiente número dentro de ese ejercicio en la sesión                      |
| `Set.weightKg`              | 0–9999.99, múltiplo de 0.25 no exigido (el stepper avanza de 2.5 en 2.5)             |
| `Set.reps`                  | Entero 1–999                                                                         |
| `Set.rpe`                   | Opcional, 1–10 en pasos de 0.5                                                       |
| `Set.rir`                   | Opcional, entero 0–10                                                                |
| `Set.notes`                 | Opcional, ≤ 200 caracteres tras `trim`; vacío → nulo                                 |

### Prellenado del siguiente set

1. Si el ejercicio ya tiene sets en este entreno → el **último** de ellos (peso, reps, RPE, RIR; notas vacías).
2. Si no → el **primer set** de ese ejercicio en el **último entreno finalizado** del usuario que lo incluya.
3. Si no hay historial → peso vacío (0) y reps vacías.

## Decisions

- **Guardado por set (Server Action)**, no todo local: no se pierde nada si se cierra la pestaña. Id del set generado en el cliente; el servidor crea si no existe y, si ya existe y es del usuario, lo trata como repetición (sin duplicar). Un id que exista con otro usuario → error genérico.
- **Propiedad en cada acción**: `requireUser()`; toda consulta filtra por `userId`; la sesión debe ser del usuario **y estar activa** para agregar/editar sets o ejercicios; ejercicios verificados con `areExercisesVisible`; la rutina de origen se busca por `id` + `userId`.
- **Edición**: actualizar un set usa `updateMany` por `id` + `userId` + sesión activa. Borrar igual con `deleteMany`.
- **Quitar ejercicio** borra su `SessionExercise` y sus sets en una transacción (con `alert-dialog` si tiene sets).
- **Finalizar** sin sets → error "Registra al menos un set o descarta el entreno." Finalizado → vuelve a `/entrenamientos`. Una sesión finalizada abierta por URL → `/entrenamientos` (el detalle es de la Phase 7).
- **Formulario de set**: peso y reps con `−`/`+` de 48px a los lados de un input numérico (`inputMode="decimal"` / `"numeric"`); paso de peso 2.5 kg, reps 1. "Más" plegado con RPE (select/stepper 0.5), RIR y notas. Tras guardar, el formulario queda prellenado con el set recién guardado.
- **Lista de rutinas**: cada tarjeta mantiene el enlace a editar y suma un botón "Empezar" (≥ 48px). Botón fijo inferior pasa a ser "Entreno libre" (primario); "Nueva rutina" queda como acción secundaria.
- **Rutas dinámicas con `cacheComponents`**: igual que `rutinas/[id]` (promesa de `params` a un hijo en `<Suspense>`); id inexistente o ajeno → `notFound()`.

## Context

- Patrones a seguir: `app/(app)/entrenamientos/rutinas/actions.ts` (Zod + estado de formulario), `lib/data/templates.ts` (`server-only`, transacciones, `updateMany`/`deleteMany` por `userId`), `components/template-editor.tsx` (hoja con `ExercisePicker`), `components/delete-template-button.tsx` (`alert-dialog`), `lib/templates/*` (lógica pura + `*.spec.ts`).
- Sin dependencias nuevas; componentes shadcn ya instalados (`sheet`, `alert-dialog`, `field`, `input`, `button`). Si hace falta uno más (p. ej. `collapsible`), se agrega con `pnpm dlx shadcn@latest add`.
- Migración: escribir con `prisma migrate diff` / `pnpm db:migrate`, quitar cualquier `CREATE SCHEMA`, no referenciar el esquema `auth`.
- Copy en español, tuteo, breve. Mobile-first a 375px, una mano: "Guardar set" y "Finalizar" abajo al alcance del pulgar; targets ≥ 48px; tokens de shadcn (modo oscuro).
- Decimales de Prisma (`Decimal`) se convierten a `number` en el módulo de datos antes de llegar a Client Components.
