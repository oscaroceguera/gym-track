# Phase 11 — PWA instalable: Validation

## Automated

- [ ] `isPublicPath("/offline")` es `true` (test en `lib/auth/routes`)
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm format:check` y `pnpm dupes` en verde

## Manual (`pnpm build && pnpm start`, Chrome a 375px)

- [ ] Sin sesión: `/manifest.webmanifest`, `/sw.js`, `/icon/192`, `/icon/512`, `/icon/maskable` y `/apple-icon` responden 200 (no redirigen a `/login`)
- [ ] DevTools › Application › Manifest: sin errores; íconos 192/512/maskable visibles; el maskable no se recorta en la vista previa
- [ ] DevTools › Application › Service workers: `sw.js` activado y controlando la página
- [ ] Chrome ofrece "Instalar app"; la app instalada abre en modo standalone en `/`
- [ ] Offline (DevTools › Network › Offline): recargar una página muestra "Sin conexión"; "Reintentar" con red de vuelta carga la página
- [ ] Cache Storage solo contiene `/offline`, íconos y `/_next/static/*` (nada de HTML con datos ni respuestas RSC)
- [ ] Cambiar `CACHE_VERSION`, rebuild y recargar: el caché viejo desaparece
- [ ] En `pnpm dev` no se registra ningún service worker
- [ ] `/offline` se lee bien en modo claro y oscuro; botón ≥ 44px
- [ ] Iniciar sesión, cerrar sesión y registrar un set siguen funcionando con el SW activo
- [ ] Celular real (Android e iOS): instalar desde el menú del navegador, ícono correcto, abre standalone → `qa-pendiente.md` si no se puede ahora

## Tono

- [ ] Copy de `/offline` en español, tuteo, frases cortas

## Definition of done

Todo lo anterior marcado (o anotado en `specs/qa-pendiente.md`) y la Phase 11 marcada en el roadmap.
