# Phase 11 — PWA instalable: Plan

## 1. Manifest e íconos

1. `app/icon.tsx`: `generateImageMetadata` → ids `192`, `512`, `maskable` (512 con el dibujo al ~60% para la zona segura); `ImageResponse` con la mancuerna (SVG de lucide `Dumbbell`) blanca sobre `#0a0a0a`.
2. `app/apple-icon.tsx`: 180×180, mismo dibujo.
3. `app/manifest.ts` con los campos de `requirements.md`; `src` de los íconos apuntando a las URLs generadas (`/icon/192`, `/icon/512`, `/icon/maskable`).
4. `app/layout.tsx`: `metadata.appleWebApp`.

## 2. Rutas públicas

1. `proxy.ts`: excluir del `matcher` `sw.js`, `manifest.webmanifest`, `icon` y `apple-icon`.
2. `lib/auth/routes.ts`: `/offline` en `isPublicPath` (+ caso en su spec si existe).
3. `app/offline/page.tsx`: página estática "Sin conexión" con botón "Reintentar" (componente cliente mínimo para `location.reload()`).

## 3. Service worker

1. `public/sw.js`: `CACHE_VERSION`, `install` (precache `/offline` + íconos, `skipWaiting`), `activate` (borrar cachés viejos, `clients.claim`), `fetch` con las tres reglas de `requirements.md`.
2. `next.config.ts`: `headers()` para `/sw.js`.
3. `components/sw-register.tsx` (`"use client"`): registra `/sw.js` con `scope: "/"` solo si `process.env.NODE_ENV === "production"` y `"serviceWorker" in navigator`; montarlo en `app/layout.tsx`.

## 4. Cierre

1. `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm format:check`, `pnpm dupes` y `validation.md` (con `pnpm build && pnpm start`).
2. Lo no probado (celular real) a `specs/qa-pendiente.md`. Marcar la Phase 11 en `roadmap.md`.
