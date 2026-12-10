# Phase 11 — PWA instalable: Validation

## Automated

- [x] `isPublicPath("/offline")` es `true` (test en `lib/auth/routes`)
- [x] `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm format:check` y `pnpm dupes` en verde

## Manual (`pnpm build && pnpm start`, Chrome a 375px)

- [x] Sin sesión: `/manifest.webmanifest`, `/sw.js`, `/icon/192`, `/icon/512`, `/icon/maskable` y `/apple-icon` responden 200 (no redirigen a `/login`)
- [x] DevTools › Application › Manifest: sin errores; íconos 192/512/maskable visibles; el maskable deja la mancuerna dentro de la zona segura (revisado en el PNG)
- [x] DevTools › Application › Service workers: `sw.js` activado y controlando la página
- [x] Chrome cumple los criterios de instalación (`Page.getInstallabilityErrors` vacío, manifest sin errores); abrir la app instalada en standalone → `qa-pendiente.md`
- [x] Offline (DevTools › Network › Offline): recargar una página muestra "Sin conexión"; "Reintentar" con red de vuelta carga la página
- [x] Cache Storage solo contiene `/offline`, íconos y `/_next/static/*` (nada de HTML con datos ni respuestas RSC)
- [x] Cambiar `CACHE_VERSION`, rebuild y recargar: el caché viejo desaparece
- [x] En `pnpm dev` no se registra ningún service worker
- [x] `/offline` se lee bien en modo claro y oscuro; botón ≥ 44px
- [ ] Iniciar sesión, cerrar sesión y registrar un set siguen funcionando con el SW activo → `qa-pendiente.md`
- [ ] Celular real (Android e iOS): instalar desde el menú del navegador, ícono correcto, abre standalone → `qa-pendiente.md` si no se puede ahora

## Tono

- [x] Copy de `/offline` en español, tuteo, frases cortas

## Definition of done

Todo lo anterior marcado (o anotado en `specs/qa-pendiente.md`) y la Phase 11 marcada en el roadmap.
