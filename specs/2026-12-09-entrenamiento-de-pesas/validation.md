# Phase 5 — Entrenamiento de pesas: Validation

## Automated

- [x] `setInput`: acepta un set válido; rechaza reps 0, 1000 o decimales, peso negativo o > 9999.99, RPE 0.5/10.5/7.3, RIR -1/11/decimal, notas de 201 caracteres, ids no UUID; notas vacías → `undefined`
- [x] `prefillSet`: usa el último set del entreno; si no hay, el primero del último entreno finalizado; si no hay historial, vacío; nunca copia notas
- [x] `step`: suma/resta 2.5, respeta mínimo y máximo, sin errores de coma flotante (57.5 + 2.5 = 60)
- [x] `formatSet`: "60 kg × 8", "62.5 kg × 5 · RPE 8", "40 kg × 12 · RIR 2"
- [x] `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm format:check`, `pnpm dupes` en verde; el build no avisa de rutas bloqueantes
- [x] La migración no contiene `CREATE SCHEMA` ni referencias a `auth`; `SessionExercise` tiene RLS habilitado

## Manual (dev, 375px, claro y oscuro)

- [x] "Empezar" en una rutina de 3 ejercicios abre el entreno con esos 3 en orden
- [x] Con un entreno abierto, `/entrenamientos` muestra "Entreno en curso · Continuar"; "Empezar" en otra rutina o "Entreno libre" llevan al entreno abierto (no se crea otro)
- [x] Entreno libre arranca vacío; "Agregar ejercicio" abre la hoja, excluye los ya agregados y agrega al final
- [x] Primer set de un ejercicio sin historial: vacío; tras guardar 60 × 8, el siguiente aparece prellenado con 60 × 8
- [x] En un entreno nuevo, el primer set de ese ejercicio se prellena con el primer set del último entreno finalizado
- [x] −/+ cambian peso de 2.5 en 2.5 y reps de 1 en 1; no bajan de 0 / 1
- [x] RPE, RIR y notas quedan plegados; si se llenan se guardan y se ven en el set
- [x] Tocar un set lo edita; guardar actualiza sin duplicar; borrar lo quita
- [x] Doble tap rápido en "Guardar set" no crea dos sets (mismo id del cliente)
- [x] Recargar a mitad del entreno conserva ejercicios (incluidos los sin sets) y sets
- [x] Quitar un ejercicio con sets pide confirmación y borra sus sets; sin sets se quita directo
- [x] "Finalizar" sin sets muestra el error; con sets vuelve a `/entrenamientos` sin banner
- [x] "Descartar" pide confirmación y borra el entreno
- [ ] Editar la rutina a mitad del entreno no cambia los ejercicios del entreno
- [ ] Abrir `/entrenamientos/sesiones/<id>` de otro usuario o inventado → 404; una sesión finalizada → `/entrenamientos`; sin sesión → `/login`
- [x] Targets ≥ 48px; "Guardar set" y "Finalizar" al alcance del pulgar; la pestaña Entrenamientos se marca activa

## Tono

- [x] Copy en español, tuteo, frases cortas (lista, entreno, formulario de set, hoja, diálogos y errores)

## Definition of done

Todo lo anterior marcado y roadmap Phase 5 marcada. Los puntos sin marcar quedan en `specs/qa-pendiente.md` para probarse al terminar el MVP.
