# Phase 2 — Autenticación: Plan

## 1. Clientes de Supabase

1. `pnpm add @supabase/ssr @supabase/supabase-js` (versiones exactas en el lockfile).
2. `lib/supabase/client.ts`: `createBrowserClient` con las dos variables públicas.
3. `lib/supabase/server.ts` (`server-only`): `createServerClient` con `cookies()` (`getAll`/`setAll`, `setAll` en try/catch para Server Components). Un cliente nuevo por llamada, nunca global.
4. `lib/supabase/proxy.ts`: `updateSession(request)` según el ejemplo oficial: sin código entre `createServerClient` y `getClaims()`, devuelve la respuesta con las cookies (y los headers de caché que pase `setAll`).

## 2. Rutas públicas y redirecciones (lógica pura + tests)

1. `lib/auth/routes.ts`: `isPublicPath(pathname)` (`/login`, `/registro`, `/auth/*`), `isAuthPage(pathname)` (`/login`, `/registro`) y `safeNextPath(value)` (solo rutas relativas que empiezan con `/` y no con `//`; si no, `/`).
2. `lib/auth/errors.ts`: `authErrorMessage(code)` → copy en español.
3. `lib/auth/routes.spec.ts` y `lib/auth/errors.spec.ts`.

## 3. Proxy

1. `proxy.ts` en la raíz: llama a `updateSession`; sin sesión y ruta no pública → redirect a `/login`; con sesión en `/login` o `/registro` → redirect a `/`. Los redirects copian las cookies de la respuesta de Supabase.
2. Matcher que excluye `_next/static`, `_next/image`, `favicon.ico` e imágenes.

## 4. Usuario en servidor y sincronización

1. `lib/data/users.ts` (`server-only`): `upsertUser({ id, email })` con Prisma.
2. `lib/auth/session.ts` (`server-only`): `getCurrentUser()` (claims → `{ id, email }` o `null`) y `requireUser()` (redirect a `/login` si no hay sesión).

## 5. Server Actions y formularios

1. shadcn: `pnpm dlx shadcn@latest add input label` (más `field` si el preset lo trae y simplifica).
2. `app/(auth)/actions.ts`: `login`, `signup` (con `emailRedirectTo` = origen + `/auth/confirm`) y `logout`. Validan con Zod, traducen errores, `login` hace `upsertUser` y redirige a `/`; `logout` hace `signOut()` y redirige a `/login`.
3. `components/auth-form.tsx` (`"use client"`): formulario compartido (email, contraseña, botón, mensaje de error/éxito con `aria-live`) usado por login y registro para no duplicar.

## 6. Páginas y layout

1. Mover las 4 pestañas a `app/(app)/` con un `layout.tsx` que pinta `<main>` + `BottomNav`; el root layout queda solo con `html`/`body`.
2. `app/(auth)/layout.tsx`: centrado, sin navegación. Páginas `login/page.tsx` (lee `?mensaje=` para "correo confirmado") y `registro/page.tsx`.
3. `app/auth/confirm/route.ts`: `exchangeCodeForSession(code)`; éxito → `upsertUser` + redirect a `safeNextPath(next)`; fallo o sin `code` → `/login?mensaje=confirmado`.
4. Dashboard (`app/(app)/page.tsx`): llama `requireUser()` dentro de `<Suspense>`, muestra el email y el botón "Cerrar sesión" (form con la action `logout`). Las otras 3 pestañas también llaman `requireUser()`.

## 7. Docs y cierre

1. `.env.example`: quitar "Se usan desde la Phase 2".
2. README: pasos de Authentication → URL Configuration (Site URL + Redirect URL `/auth/confirm`).
3. `AGENTS.md`: ubicación de los clientes (`lib/supabase/*`), `requireUser()` y `upsertUser` si cambia algo de lo descrito.
4. Correr checks + `validation.md`; marcar la Phase 2 en `roadmap.md`.
