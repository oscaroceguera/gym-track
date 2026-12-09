# Phase 3 — Ejercicios: Plan

## 1. Lógica pura + tests

1. `lib/exercises/muscle-groups.ts`: `muscleGroupLabels` (enum → etiqueta, tabla de requirements) y `muscleGroupOrder` (orden del enum). Importa el tipo del enum desde el cliente generado de Prisma (solo tipos/valores del enum, sin `db`).
2. `lib/exercises/search.ts`: `normalizeExerciseName(name)`, `filterExercises(list, { query, muscleGroup })` y `groupByMuscle(list)` (orden del enum, alfabético `es` dentro del grupo, omite grupos vacíos).
3. `lib/exercises/schema.ts`: esquema Zod `exerciseInput` (`name` limpio 2–60, `muscleGroup` del enum) y `cleanExerciseName` (trim + colapsar espacios).
4. `lib/exercises/*.spec.ts`: normalización (acentos, mayúsculas, espacios), filtro por texto y grupo, agrupado y orden, validación Zod.

## 2. Catálogo (migración)

1. Migración `prisma/migrations/<ts>_seed_exercises/migration.sql`: `CREATE UNIQUE INDEX "Exercise_catalog_name_key" ON "Exercise"("name") WHERE "userId" IS NULL;` y luego `INSERT INTO "Exercise" ("id","userId","name","muscleGroup") VALUES (gen_random_uuid(), NULL, …) ON CONFLICT ("name") WHERE "userId" IS NULL DO NOTHING;` con ~60 ejercicios (4–6 por grupo; `OTHER` puede quedar vacío).
2. Comentario en `prisma/schema.prisma` sobre `Exercise` mencionando el índice parcial del catálogo.
3. Aplicar con `pnpm db:deploy` (o `pnpm db:migrate`) y comprobar que `prisma migrate diff` no propone borrar el índice; si lo hace, documentarlo en AGENTS.md.

## 3. Datos (server-only)

1. `lib/data/exercises.ts` (`server-only`): `listExercises(userId)` (catálogo + propios, `select` de `id`, `name`, `muscleGroup`, `userId`) y `createExercise(userId, { name, muscleGroup })`.

## 4. Server Action

1. `app/(app)/entrenamientos/ejercicios/actions.ts`: `createExerciseAction(prev, formData)`: `requireUser()`, Zod, chequeo de duplicado normalizado contra `listExercises`, `createExercise`, `P2002` → mismo mensaje de duplicado, `redirect("/entrenamientos/ejercicios")`. Devuelve `{ values, fieldErrors, error }` como `AuthFormState`.

## 5. Componentes

1. `components/exercise-picker.tsx` (`"use client"`): input de búsqueda (`type="search"`), chips de grupo con scroll horizontal, lista agrupada con encabezados, etiqueta "Propio", estado vacío "No hay ejercicios que coincidan". Prop `onSelect?` (si existe, cada fila es un botón ≥ 48px).
2. `components/exercise-form.tsx` (`"use client"`): `useActionState`, campo nombre, select de grupo muscular, botón "Guardar" abajo al alcance del pulgar, errores con `aria-live`.

## 6. Páginas y navegación

1. `app/(app)/entrenamientos/ejercicios/page.tsx`: `<Protected>`; carga `listExercises(user.id)` dentro del Suspense y pinta `ExercisePicker`; botón "Nuevo ejercicio" fijo abajo.
2. `app/(app)/entrenamientos/ejercicios/nuevo/page.tsx`: `<Protected>` + `ExerciseForm`, enlace "Cancelar" a la lista.
3. `app/(app)/entrenamientos/page.tsx`: mantener "Próximamente" para rutinas/entrenos y agregar un enlace grande a "Ejercicios".
4. Verificar que la pestaña Entrenamientos se marca activa en las subrutas (`isActiveRoute` ya lo cubre).

## 7. Docs y cierre

1. `AGENTS.md`: índice parcial del catálogo y que el catálogo vive en migraciones (agregar ejercicios = nueva migración).
2. Correr `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm format:check`, `pnpm dupes` + `validation.md`; marcar la Phase 3 en `roadmap.md`.
