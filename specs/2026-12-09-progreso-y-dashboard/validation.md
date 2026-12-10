# Phase 10 — Progreso y Dashboard: Validation

## Automated

- [x] `weekStart`: domingo → lunes anterior; lunes → el mismo día
- [x] `weeklyVolume`: 12 semanas en orden, vacías en 0; suma sesiones de la misma semana; ignora filas fuera de la ventana; filtra por músculo; decimales (62.5 × 8 = 500)
- [x] `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm format:check` y `pnpm dupes` en verde; el build no avisa de rutas bloqueantes

## Manual (dev, 375px, claro y oscuro)

- [x] `/progreso`: con entrenos finalizados aparece "Volumen semanal" con barras; sin entrenos, mensaje vacío
- [x] Tocar un chip de músculo filtra las barras; "Todos" regresa al total
- [ ] Un entreno activo (sin finalizar) no cuenta en el volumen → `qa-pendiente.md`
- [x] `/`: último entreno, peso y nutrición de hoy con datos; cada tarjeta enlaza a su detalle (PRs con datos: ver `qa-pendiente.md`)
- [ ] Cuenta sin datos: cada tarjeta muestra su mensaje vacío y su acción → `qa-pendiente.md`
- [x] La gráfica y las tarjetas se leen bien en modo oscuro; chips ≥ 44px
- [x] El log de `pnpm dev` no muestra errores de sesión/Suspense con la sesión iniciada

## Tono

- [x] Copy en español, tuteo, frases cortas

## Definition of done

Todo lo anterior marcado (o anotado en `specs/qa-pendiente.md`) y la Phase 10 marcada en el roadmap.
