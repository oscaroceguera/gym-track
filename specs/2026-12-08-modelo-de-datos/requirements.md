# Phase 1 — Modelo de datos: Requirements

## Scope

Incluye:

- Prisma 7 conectado a un proyecto Supabase en la nube (URL pooled para la app + URL directa/session para el CLI).
- `prisma/schema.prisma` con todo el modelo del dominio.
- Primera migración aplicada al proyecto Supabase.
- RLS activado en todas las tablas (sin políticas).
- Cliente Prisma en un módulo server-only.

No incluye: clientes de Supabase Auth ni sincronización de usuarios (Phase 2), seed de ejercicios (Phase 3), queries de dominio ni UI.

### Modelos

Todos los ids son UUID. Todas las tablas del usuario tienen `userId` (UUID) con `onDelete: Cascade` desde `User`. Pesos siempre en **kg**.

| Modelo             | Campos principales                                                                                                                                  |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `User`             | `id` (= `auth.users.id`, sin default), `email` único, `createdAt`                                                                                   |
| `Exercise`         | `userId?` (null = catálogo base), `name`, `muscleGroup` (enum), `createdAt`; único `(userId, name)`                                                 |
| `WorkoutTemplate`  | `userId`, `name`, `daysOfWeek Int[]` (0 = domingo … 6), `visibility` (enum `PRIVATE`/`PUBLIC`, default `PRIVATE`), `createdAt`, `updatedAt`         |
| `TemplateExercise` | `templateId`, `exerciseId`, `position`; único `(templateId, position)` — orden de ejercicios en la rutina                                           |
| `WorkoutSession`   | `userId`, `templateId?` (`SetNull` al borrar rutina), `startedAt`, `endedAt?`, `notes?`                                                             |
| `Set`              | `userId`, `sessionId`, `exerciseId`, `position`, `weightKg Decimal(6,2)`, `reps`, `rpe Decimal(3,1)?`, `rir?`, `notes?`, `createdAt`                |
| `CardioSession`    | `userId`, `sessionId?` (dentro de un entreno o independiente), `type` (enum), `durationSec`, `distanceKm Decimal(6,2)?`, `calories?`, `performedAt` |
| `WeightLog`        | `userId`, `date` (`@db.Date`), `weightKg Decimal(5,2)`; único `(userId, date)`                                                                      |
| `NutritionLog`     | `userId`, `date` (`@db.Date`), `calories`, `proteinG`, `carbsG?`, `fatG?`; único `(userId, date)`                                                   |

Enums: `MuscleGroup` (CHEST, BACK, SHOULDERS, BICEPS, TRICEPS, FOREARMS, QUADS, HAMSTRINGS, GLUTES, CALVES, CORE, FULL_BODY, OTHER), `CardioType` (RUN, BIKE, ROW, ELLIPTICAL, STAIRS, SWIM, WALK, OTHER), `Visibility` (PRIVATE, PUBLIC).

Borrar un `Exercise` usado en sets o rutinas está bloqueado (`NoAction`: se revisa al final de la sentencia, así que borrar un usuario en cascada sí funciona).

## Decisions

- **kg siempre**, sin preferencia de unidad: simplifica PRs y volumen.
- **`User.id` = UUID de Supabase Auth**, sin FK a `auth.users` (los schemas de Supabase no se referencian desde migraciones de Prisma). Se llena en Phase 2.
- **`Set.id` acepta ids generados en el cliente** (default `uuid()` solo como respaldo), listo para el sync idempotente de Phase 12.
- **`Set` lleva su propio `userId`** (PRs y volumen filtran directo por usuario); `TemplateExercise` no, hereda el dueño de su rutina.
- **Supabase en la nube**, sin Docker ni Supabase CLI.
- **Rol dedicado `prisma`** (recomendación de Supabase): el usuario lo crea en el SQL editor; tiene `bypassrls` y `createdb` (para la shadow DB de `migrate dev`).
- **Conexiones**: `DATABASE_URL` = Transaction pooler (puerto 6543) para la app en Vercel (serverless); `DIRECT_URL` = Session pooler (5432) para el CLI (`migrate`, `studio`).
- **RLS activo sin políticas**: nadie con rol `anon`/`authenticated` lee ni escribe por la Data API. No se referencia el schema `auth`, así que la migración funciona en la shadow DB. La protección real es el filtro por `userId` en el módulo de datos.
- **Prisma 7.10.1** (última estable; el tag `latest` de npm apunta a un RC de 8.0), generador `prisma-client` + `@prisma/adapter-pg`.
- **Sin `dotenv`**: `prisma.config.ts` carga `.env.local` con `process.loadEnvFile` de Node.

## Context

- Dependencias nuevas (aprobadas por el stack): `prisma` (dev), `@prisma/client`, `@prisma/adapter-pg`, `server-only`.
- El cliente generado va en `lib/generated/prisma/` y no se sube al repo; `postinstall` lo regenera (Vercel).
- El agente nunca lee `.env.local`; el usuario pega las URLs.
- Seguir `AGENTS.md`: Prisma solo en módulos server-only bajo `lib/`.
