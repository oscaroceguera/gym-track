# Phase 7 — Historial y PRs: Validation

## Automated

- [x] `estimatedOneRepMax`: 100 × 1 → 100; 100 × 10 → 133.33
- [x] `detectPRs`: el primer set nunca es PR; más peso → "weight"; mismo peso con más reps → "e1rm"; empate → nada; ambos → "weight"; dos PRs seguidos en un entreno; ejercicios distintos no se mezclan; un set más ligero después de un PR no es PR
- [x] `formatDuration`: 45 min → "45 min"; 65 min → "1 h 05 min"; 120 min → "2 h"; menos de 1 min → "1 min"
- [x] `mergeHistory`: mezcla por fecha descendente, corta la página, `hasMore` correcto en la última página
- [x] `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm format:check`, `pnpm dupes` en verde; sin avisos de rutas bloqueantes

## Manual (dev, 375px, claro y oscuro)

- [x] Entrenamientos tiene el enlace "Historial"
- [x] El historial muestra entrenos terminados y cardio independiente mezclados por fecha; el entreno activo no aparece
- [x] La tarjeta del entreno muestra nombre, fecha, duración, "N ejercicios · M sets" y "N PRs" cuando los hay
- [x] El detalle muestra ejercicios, sets con insignia de PR y cardio; el cardio enlaza a su edición
- [x] En un entreno activo, un set que supera tu mejor peso muestra "PR peso"; con mismo peso y más reps, "PR 1RM"; uno igual, nada
- [x] Borrar un set PR en el entreno activo recalcula las insignias
- [x] Borrar un entreno terminado pide confirmación, vuelve al historial y desaparece; sus PRs dejan de contar
- [x] Abrir un entreno terminado por su URL de sesión lleva a su detalle
- [x] `/entrenamientos/historial/<id>` inventado → 404
- [x] Con más de 20 elementos aparece "Ver más" (o se prueba bajando el tamaño de página en dev)
- [x] Targets ≥ 48px; la pestaña Entrenamientos se marca activa

## Tono

- [x] Copy en español, tuteo, frases cortas

## Definition of done

Todo lo anterior marcado (o anotado en `specs/qa-pendiente.md`) y roadmap Phase 7 marcada.
