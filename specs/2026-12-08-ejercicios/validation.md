# Phase 3 — Ejercicios: Validation

## Automated

- [x] `normalizeExerciseName`: " Sentadilla BÚLGARA " → "sentadilla bulgara"; ñ/ü/acentos se normalizan igual que su versión sin marca
- [x] `filterExercises`: query vacía devuelve todo; "press banca" no encuentra "Press de banca" pero "press de" sí (substring); filtro por grupo + texto combinados
- [x] `groupByMuscle`: grupos en el orden del enum, alfabético `es` dentro ("Curl" antes de "Curl martillo"), grupos vacíos omitidos
- [x] `exerciseInput` (Zod): rechaza nombre de 1 carácter, de 61, vacío tras trim y un grupo fuera del enum; acepta y limpia espacios
- [x] Toda etiqueta de `MuscleGroup` existe en `muscleGroupLabels` (test que recorre el enum)
- [x] `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm format:check`, `pnpm dupes` en verde

## Database

- [x] `pnpm db:deploy` aplica la migración; la tabla tiene 59 filas con `userId` null y cada grupo (salvo `OTHER`) tiene 4–6
- [x] Re-ejecutar el `INSERT` de la migración a mano no duplica filas (`ON CONFLICT`)
- [x] `pnpm db:migrate` (o `prisma migrate diff` contra el schema) no genera una migración que borre el índice parcial

## Manual (dev, 375px, claro y oscuro)

- [x] Entrenamientos → "Ejercicios" abre la lista; la pestaña Entrenamientos sigue activa
- [x] Buscar "sentadilla" filtra al instante; "bulgara" (sin acento) encuentra "Sentadilla búlgara"
- [x] Chips de grupo filtran y combinan con el texto; "Todos" lo quita
- [x] Sin coincidencias se ve "No hay ejercicios que coincidan"
- [x] "Nuevo ejercicio" → crear "Hip thrust con banda" (Glúteos) → vuelve a la lista y aparece con "Propio"
- [x] Crear "press de BANCA" (duplicado de catálogo) muestra el error en español y conserva lo escrito
- [x] Nombre de 1 carácter muestra el error de longitud
- [x] Con otro usuario, el ejercicio propio del primero no aparece; el catálogo sí
- [x] Sin sesión, `/entrenamientos/ejercicios` y `/nuevo` redirigen a `/login`
- [x] Targets ≥ 48px; "Nuevo ejercicio" y "Guardar" al alcance del pulgar

## Tono

- [x] Nombres del catálogo, etiquetas y mensajes en español, tuteo, frases cortas

## Definition of done

Todo lo anterior marcado, AGENTS.md al día con el índice parcial y el seed por migración, roadmap Phase 3 marcada.
