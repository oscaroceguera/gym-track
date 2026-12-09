# Phase 6 — Cardio: Validation

## Automated

- [x] `cardioInput`: acepta lo mínimo (tipo + minutos) y lo completo; convierte minutos a segundos; vacíos → `undefined`; rechaza tipo inválido, 0 o 1441 minutos, minutos decimales, distancia 0 o 1000, calorías 0 o 10000, fecha futura (> 5 min) o de hace más de un año, ids no UUID
- [x] `formatPace`: correr 30 min / 5 km → "6:00 /km"; bici 60 min / 30 km → "30.0 km/h"; remo 8 min / 2 km → "2:00 /500 m"; nadar 30 min / 1.5 km → "2:00 /100 m"; elíptica o sin distancia → nada; redondea segundos sin dar "x:60"
- [x] `formatCardio`: "Correr · 30 min · 5 km · 6:00 /km · 300 kcal"; sin opcionales → "Escaladora · 20 min"
- [x] `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm format:check`, `pnpm dupes` en verde; el build no avisa de rutas bloqueantes

## Manual (dev, 375px, claro y oscuro)

- [x] "Registrar cardio" → elegir Correr, 30 min, 5 km → vuelve a Entrenamientos y aparece en "Cardio reciente" con fecha de hoy y "6:00 /km"
- [x] Registrar cardio con fecha de ayer: aparece con la fecha de ayer; una fecha futura muestra error
- [x] Guardar sin tipo o sin minutos muestra el error en español y conserva lo escrito
- [x] Editar una sesión independiente cambia sus datos; "Borrar" pide confirmación y la quita de la lista
- [x] En un entreno activo, "Agregar cardio" abre la hoja (sin fecha); al guardar se cierra y el cardio aparece en el entreno
- [x] Tocar un cardio del entreno lo abre para editar o borrar
- [x] Un entreno con solo cardio se puede finalizar; vacío muestra "Registra al menos un set o cardio, o descarta el entreno."
- [ ] Descartar un entreno borra su cardio (no aparece en "Cardio reciente")
- [x] El cardio de un entreno no aparece en "Cardio reciente"
- [x] `/entrenamientos/cardio/<id>` inventado → 404
- [x] Targets ≥ 48px; "Guardar" al alcance del pulgar; la pestaña Entrenamientos se marca activa

## Tono

- [x] Copy en español, tuteo, frases cortas (formulario, hoja, lista, diálogos y errores)

## Definition of done

Todo lo anterior marcado (o anotado en `specs/qa-pendiente.md`) y roadmap Phase 6 marcada.
