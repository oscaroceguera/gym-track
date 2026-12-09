# Phase 2 — Autenticación: Validation

## Automated

- [x] `lib/auth/routes.spec.ts`: `isPublicPath` (`/login`, `/registro`, `/auth/confirm` públicas; `/`, `/progreso`, `/loginx` no), `isAuthPage`, `safeNextPath` (`/progreso` ok; `//evil.com`, `https://evil.com`, vacío y `null` → `/`)
- [x] `lib/auth/errors.spec.ts`: cada código conocido da su mensaje en español; un código desconocido o `undefined` da el genérico
- [x] `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm format:check`, `pnpm dupes` en verde
- [x] Importar `lib/supabase/server.ts` o `lib/auth/session.ts` desde un Client Component rompe el build (`server-only`) — probar y revertir

## Manual (dev, 375px)

- [x] Sin sesión, `/`, `/entrenamientos`, `/progreso` y `/nutricion` redirigen a `/login`
- [x] Login y registro no muestran la navegación inferior; se ven bien en claro y oscuro
- [x] Registro con email inválido o contraseña < 8 muestra el error en español sin recargar los campos vacíos
- [x] Registro válido muestra "Revisa tu correo"; llega el correo; el enlace abre `/auth/confirm` y confirma la cuenta
- [ ] El enlace abierto en el mismo navegador entra directo al Dashboard (en la prueba cayó al aviso de `/login`; `/auth/confirm` ahora registra el código de error)
- [x] Después de confirmar, la tabla `User` tiene una fila con el mismo id que `auth.users` y el email
- [x] Login con contraseña incorrecta: mensaje en español; login correcto: Dashboard con el email
- [x] Con sesión, `/login` y `/registro` redirigen a `/`
- [x] "Cerrar sesión" lleva a `/login`; después `/` vuelve a pedir login
- [x] Recargar con sesión activa no la pierde (cookies refrescadas por el proxy)
- [x] `/auth/confirm` sin `code` o con uno inválido → `/login` con "Tu correo está confirmado. Inicia sesión."

## Tono

- [x] Todo el copy en español, tuteo, frases cortas; sin textos en inglés de Supabase en pantalla

## Definition of done

Todo lo anterior marcado, README con la configuración de URLs de Supabase, `.env.example` al día, roadmap Phase 2 marcada.
