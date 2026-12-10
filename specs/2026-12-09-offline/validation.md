# Phase 12 — Offline: Validation

## Automated

- [x] `lib/offline/queue.spec.ts`: coalescer saves por id conservando `seq`; delete sobre save pendiente; `settle` no quita una op editada durante el envío y devuelve las rechazadas; `mergeSets` agrega, edita, borra y ordena
- [x] `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm format:check` y `pnpm dupes` en verde

## Manual (`pnpm build && pnpm start`, Chrome a 375px, con sesión)

No probado en esta fase (sin navegador libre ni cuenta de prueba): todo va a `specs/qa-pendiente.md`. Ya probado: `pnpm start` arranca sin errores, `/login` 200 y `/entrenamientos` sin sesión → `/login`.

- [ ] Iniciar entreno con red → Offline → registrar 3 sets, editar uno, borrar otro: se ven marcados como pendientes, el prefill usa el último set, banner y contador correctos
- [ ] Volver a Online: se sincronizan solos, en orden, sin duplicados (historial / BD); el contador llega a 0
- [ ] Offline + recargar → `/offline`; con red, abrir cualquier página de la app → la cola se vacía
- [ ] Doble envío (dos pestañas o sincronizar dos veces) → sin duplicados
- [ ] Finalizar con pendientes y sin red → mensaje; con red → finaliza
- [ ] Con red, registrar un set funciona igual que antes (aparece al instante, sin marca al sincronizar)
- [ ] Banner y marca legibles en claro y oscuro; no tapan la barra inferior; sin errores en consola ni en el log del servidor

## Tono

- [x] Copy en español, tuteo, frases cortas

## Definition of done

Todo lo anterior marcado (o anotado en `specs/qa-pendiente.md`) y la Phase 12 marcada en el roadmap.
