# Phase 11 — PWA instalable: Requirements

## Scope

Incluye:

- **Manifest** (`app/manifest.ts`): `name` "GymTrack", `short_name` "GymTrack", descripción del layout, `lang: "es"`, `start_url: "/"`, `scope: "/"`, `display: "standalone"`, `orientation: "portrait"`, colores iguales a `viewport.themeColor` (fondo y tema `#0a0a0a`). Íconos 192, 512 y 512 `maskable`.
- **Íconos generados en código** con `ImageResponse` (`next/og`, ya incluido en Next): mancuerna blanca sobre `#0a0a0a`. `app/icon.tsx` con `generateImageMetadata` (192, 512, maskable con margen de zona segura) y `app/apple-icon.tsx` (180). Se conserva `app/favicon.ico`.
- **Metadatos iOS** en el layout: `appleWebApp` (`capable`, `title`, `statusBarStyle`).
- **Service worker** escrito a mano (`public/sw.js`), sin dependencias:
  - `install`: precachea `/offline` y los íconos.
  - `activate`: borra cachés de versiones anteriores y toma control (`clients.claim`).
  - `fetch` (solo GET del mismo origen):
    - `/_next/static/*` e íconos → **cache-first** (archivos con hash, inmutables).
    - Navegaciones (`request.mode === "navigate"`) → **solo red**; si falla, responde la página `/offline` cacheada.
    - Todo lo demás (RSC, Server Actions, APIs, Supabase) → no se toca.
- **Página `/offline`**: estática y pública, en español: "Sin conexión", una frase y un botón "Reintentar" (recarga). Sin datos del usuario.
- **Registro del SW** desde un componente cliente en el layout raíz, **solo en producción**.
- **Instalación** con el menú del navegador (Android "Instalar app", iOS "Agregar a inicio"); sin botón propio.

No incluye: cola offline de sets ni sincronización (Phase 12), indicador offline (Phase 12), `experimental.useOffline`, notificaciones push, botón de instalar, cachear páginas con datos del usuario.

## Decisions

- **Íconos con `next/og`**: sin dependencias nuevas ni binarios que mantener; un solo dibujo para todos los tamaños.
- **SW a mano** (no Serwist/Workbox): el alcance cabe en un archivo pequeño y evita una dependencia nueva.
- **No se guarda HTML de páginas con datos**: evita mostrar datos viejos o de otra cuenta en un celular compartido; así cerrar sesión no necesita limpiar cachés. Ver datos sin conexión queda para la Phase 12.
- **SW solo en producción**: en `next dev` un SW interfiere con HMR; se prueba con `pnpm build && pnpm start` (localhost cuenta como origen seguro).
- **Rutas del PWA fuera del proxy**: `sw.js`, `manifest.webmanifest`, `/icon/*` y `/apple-icon` se excluyen del `matcher` de `proxy.ts` (hoy solo se excluyen por extensión, y sin sesión redirigirían a `/login`, lo que rompe la instalación). `/offline` se agrega a `isPublicPath`.
- **Headers de `/sw.js`** en `next.config.ts` (`Cache-Control: no-cache, no-store, must-revalidate`, `Content-Type` JS) según la guía de PWA de Next, para que las actualizaciones del SW lleguen.
- **Versionado del caché**: una constante `CACHE_VERSION` en `sw.js`; al cambiarla, `activate` borra los cachés viejos.

## Context

- Guías: `node_modules/next/dist/docs/app/guides/progressive-web-apps.md`, `app/api-reference/file-conventions/metadata/{manifest,app-icons}.md`, `app/api-reference/functions/generate-image-metadata.md`.
- Cargar los skills `pwa-development` y `service-worker` antes de escribir el SW.
- `app/layout.tsx` ya tiene `viewport.themeColor` y `viewportFit: "cover"`; `lib/auth/routes.ts` define las rutas públicas.
- Copy en español, tuteo, breve. Mobile-first a 375px, targets ≥ 44px, tokens de shadcn (modo oscuro) en `/offline`.
- La prueba en el celular real va a `specs/qa-pendiente.md` si no se hace en esta fase.
