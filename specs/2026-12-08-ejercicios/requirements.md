# Phase 3 — Ejercicios: Requirements

## Scope

Incluye:

- Catálogo base de ~60 ejercicios en español (4–6 por grupo muscular), compartido por todos (`Exercise.userId = null`), cargado por una migración de datos.
- Crear ejercicios propios: nombre + grupo muscular. Solo los ve quien los crea.
- Página `/entrenamientos/ejercicios`: lista de catálogo + propios con buscador y filtro por grupo muscular, y botón "Nuevo ejercicio".
- Componente reutilizable de búsqueda/selección (`ExercisePicker`) que usarán Rutinas (Phase 4) y Entreno (Phase 5). En esta fase lo usa la página de la lista.
- Enlace a "Ejercicios" desde la pestaña Entrenamientos (que sigue siendo "Próximamente" para lo demás).

No incluye: editar ni borrar ejercicios (propios o del catálogo), notas/descripción/imágenes, varios grupos musculares por ejercicio, equipo, compartir ejercicios.

### Datos

Sin cambios de columnas: el modelo `Exercise` de la Phase 1 ya tiene lo necesario.

| Campo         | Origen                                                                                      |
| ------------- | ------------------------------------------------------------------------------------------- |
| `name`        | Texto del usuario, 2–60 caracteres tras `trim` y colapsar espacios                          |
| `muscleGroup` | Enum `MuscleGroup` existente                                                                |
| `userId`      | `null` para el catálogo; el id del usuario autenticado para los propios (nunca del cliente) |

### Etiquetas de grupo muscular

| Enum         | Etiqueta        |
| ------------ | --------------- |
| `CHEST`      | Pecho           |
| `BACK`       | Espalda         |
| `SHOULDERS`  | Hombros         |
| `BICEPS`     | Bíceps          |
| `TRICEPS`    | Tríceps         |
| `FOREARMS`   | Antebrazos      |
| `QUADS`      | Cuádriceps      |
| `HAMSTRINGS` | Isquiotibiales  |
| `GLUTES`     | Glúteos         |
| `CALVES`     | Pantorrillas    |
| `CORE`       | Core            |
| `FULL_BODY`  | Cuerpo completo |
| `OTHER`      | Otro            |

### Validación (Zod, en la Server Action)

| Campo         | Regla                                                                                             |
| ------------- | ------------------------------------------------------------------------------------------------- |
| `name`        | 2–60 caracteres; no repetir (sin distinguir mayúsculas ni acentos) uno del catálogo ni uno propio |
| `muscleGroup` | Uno de los valores del enum                                                                       |

## Decisions

- **Seed por migración SQL** (`prisma/migrations/<ts>_seed_exercises`): `pnpm db:deploy` deja el catálogo en cualquier entorno sin dependencias nuevas ni pasos manuales. Usa `INSERT … ON CONFLICT DO NOTHING` contra un índice único parcial nuevo `("name") WHERE "userId" IS NULL` (Postgres trata `NULL` como distinto, así que `@@unique([userId, name])` no protege el catálogo). Prisma no expresa índices parciales: el índice vive solo en SQL y se documenta en un comentario del schema.
- **Búsqueda en el cliente**: la página carga en el servidor catálogo + propios (una consulta: `userId IS NULL OR userId = <usuario>`) y el `ExercisePicker` filtra en memoria. Sin round trips por tecla; sirve después para el modo offline.
- **Búsqueda y duplicados sin acentos ni mayúsculas**: una función pura `normalizeExerciseName` (minúsculas, quita diacríticos con `NFD`, `trim`, colapsa espacios) se usa en el filtro y en la regla de duplicados. "press de banca" encuentra "Press de Banca"; "sentadilla bulgara" encuentra "Sentadilla búlgara".
- **Duplicados**: la Server Action compara el nombre normalizado contra lo que el usuario ve. La base además rechaza el duplicado exacto propio (`@@unique([userId, name])`); ese error (`P2002`) se traduce al mismo mensaje.
- **Crear**: formulario en `/entrenamientos/ejercicios/nuevo` (página propia, sin diálogo: no hace falta otro componente de shadcn). Al guardar vuelve a la lista. El nombre se guarda limpio (trim + espacios colapsados) respetando mayúsculas/acentos tal como se escribió.
- **Orden de la lista**: agrupada por grupo muscular en el orden del enum, alfabética dentro del grupo (`localeCompare` con `es`). Los propios se marcan con una etiqueta "Propio".
- **Filtro por grupo**: chips/botones horizontales con scroll ("Todos" + cada grupo), además del buscador.
- **`ExercisePicker`** recibe `exercises` y un `onSelect?` opcional; sin `onSelect` solo lista (página de catálogo). Phase 4/5 pasarán `onSelect`. No se construye nada más de selección ahora.

## Context

- Sin dependencias nuevas. Componentes shadcn: reusar `button`, `input`, `field`, `label`; para el grupo muscular usar `<select>` nativo estilizado o el `select` de shadcn si se agrega con `pnpm dlx shadcn@latest add select` (en el stack aprobado).
- Patrones a seguir: `lib/auth/actions.ts` (Zod + `useActionState` + `fieldErrors`), `components/auth-form.tsx`, `lib/data/users.ts` (`server-only`), `<Protected>` / `requireUser()` en cada página y en la action.
- Migraciones: sin `CREATE SCHEMA` ni referencias al schema `auth` (AGENTS.md). La migración se escribe a mano y se aplica con `pnpm db:deploy` / `pnpm db:migrate`.
- RLS ya está activo en `Exercise` (Phase 1); Prisma no depende de él. Revisar que la política de lectura permita filas con `userId IS NULL` si alguna vez se lee con el cliente de Supabase (hoy no).
- `cacheComponents: true`: lo que lee la sesión va dentro de `<Suspense>` (vía `<Protected>`).
- Copy en español, tuteo, breve. Mobile-first a 375px, targets ≥ 48px, tokens de shadcn (modo oscuro).
