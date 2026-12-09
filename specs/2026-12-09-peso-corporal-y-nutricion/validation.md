# Phase 8 — Peso corporal y nutrición: Validation

## Automated

- [ ] `dayToDate`/`dateToDay`: ida y vuelta sin cambiar el día; `formatDay("2026-12-09")` → "mié, 9 dic" sin importar la zona horaria del proceso
- [ ] `dayInput`: acepta hoy y hace un año; rechaza formato inválido, "2026-02-30", más de 1 día en el futuro y más de 1 año atrás
- [ ] `weightInput`: acepta 72.5; redondea 72.456 → 72.46; rechaza vacío, 19.9, 400.1 y texto
- [ ] `nutritionInput`: acepta lo mínimo (calorías + proteína) y lo completo; vacíos opcionales → `undefined`; rechaza decimales, negativos y valores sobre el máximo
- [ ] `toWeightSeries`: ordena ascendente sin importar el orden de entrada; lista vacía → `[]`
- [ ] Specs de cardio en verde después de mover `toDateInput`
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm format:check` y `pnpm dupes` en verde; el build no avisa de rutas bloqueantes

## Manual (dev, 375px, claro y oscuro)

- [ ] `/progreso`: registrar 80 kg hoy → aparece en la lista; con 1 registro la gráfica muestra el mensaje vacío
- [ ] Registrar peso de ayer y de hace una semana → la gráfica dibuja la línea en orden de fecha
- [ ] Volver a guardar peso en un día que ya tiene registro lo reemplaza (no aparece dos veces)
- [ ] Tocar un registro llena el formulario; "Borrar" pide confirmación y lo quita de la lista y de la gráfica
- [ ] Una fecha futura muestra error y conserva lo escrito
- [ ] `/nutricion`: sin registro hoy → "Aún no registras nada hoy."; guardar 2200 kcal / 150 g → el resumen lo muestra; carbs y grasas solo aparecen si se capturaron
- [ ] Elegir una fecha con registro precarga sus valores; guardar lo actualiza; "Borrar" lo quita
- [ ] Las fechas de la lista coinciden con las elegidas (no se corren un día)
- [ ] La gráfica se lee bien en modo oscuro
- [ ] Targets ≥ 48px; "Guardar" al alcance del pulgar; se marcan activas las pestañas Progreso y Nutrición

## Tono

- [ ] Copy en español, tuteo, frases cortas (formularios, resumen, mensajes vacíos, diálogos y errores)

## Definition of done

Todo lo anterior marcado (o anotado en `specs/qa-pendiente.md`) y la Phase 8 marcada en el roadmap.
