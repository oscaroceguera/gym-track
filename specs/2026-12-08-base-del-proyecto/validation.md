# Phase 0 — Base del proyecto: Validation

## Automated

- [x] `pnpm lint` sin errores
- [x] `pnpm typecheck` sin errores
- [x] `pnpm test`: `lib/nav.spec.ts` pasa — `/` activo solo en `/`; `/progreso` activo en `/progreso` y `/progreso/x`; no activo en `/progresoX`
- [x] `pnpm build` exitoso
- [x] `pnpm dupes` sin duplicados

## Manual (375px)

- [x] Las 4 pestañas navegan a su ruta y muestran su placeholder
- [x] La pestaña activa se distingue visualmente y tiene `aria-current="page"`
- [x] Cada pestaña mide ≥ 48px de alto
- [x] La barra no tapa contenido al hacer scroll
- [x] Con `prefers-color-scheme: dark` el tema cambia a oscuro; en claro, a claro
- [x] No hay colores fijos fuera de los tokens del tema

## Tono

- [x] Todo el copy visible está en español; `<html lang="es">`

## Definition of done

Todo lo anterior marcado, README con setup en español, `.env.example` presente, roadmap Phase 0 marcada.
