# Phase 2 — Autenticación: Requirements

## Scope

Incluye:

- Clientes de Supabase con `@supabase/ssr`: browser, server (Server Components / Actions / Route Handlers) y el de `proxy.ts`.
- Registro (`/registro`) y login (`/login`) con email y contraseña; logout con un botón "Cerrar sesión".
- Confirmación por email: el enlace del correo lleva a `/auth/confirm`, que crea la sesión y entra a la app.
- Protección de rutas en `proxy.ts` y re-chequeo del usuario en cada página protegida (`requireUser()`).
- Fila en la tabla `User` (id = id de Supabase Auth, email) creada o actualizada con upsert de Prisma.

No incluye: recuperar contraseña, cambiar email/contraseña, perfil, login social, borrar cuenta.

### Rutas

| Ruta            | Acceso                      | Qué hace                                                                    |
| --------------- | --------------------------- | --------------------------------------------------------------------------- |
| `/login`        | Pública (con sesión → `/`)  | Email + contraseña; enlace a registro                                       |
| `/registro`     | Pública (con sesión → `/`)  | Email + contraseña; al enviar muestra "Revisa tu correo para confirmar"     |
| `/auth/confirm` | Pública (Route Handler GET) | Canjea el `code` del enlace por una sesión, hace upsert de `User`, va a `/` |
| Todo lo demás   | Con sesión (sin → `/login`) | Las 4 pestañas actuales                                                     |

### Validación (Zod, en las Server Actions)

| Campo      | Login        | Registro            |
| ---------- | ------------ | ------------------- |
| `email`    | email válido | email válido        |
| `password` | no vacío     | mínimo 8 caracteres |

## Decisions

- **Solo registro + login + logout** (roadmap). Recuperar contraseña queda fuera.
- **Sincronización con upsert de Prisma en el servidor**, sin triggers sobre `auth.users` (las migraciones no tocan el schema `auth`). El upsert corre donde nace una sesión: al hacer login y en `/auth/confirm`. `requireUser()` solo lee las claims (sin escribir en cada request).
- **Confirmación por email activa** (default de Supabase). Se usa el enlace por defecto del correo (`{{ .ConfirmationURL }}`), que con el flujo PKCE de `@supabase/ssr` redirige a `/auth/confirm?code=…`. No hace falta editar la plantilla del correo (en proyectos Free nuevos no se puede sin SMTP propio).
- **Si el canje del código falla** (p. ej. el enlace se abrió en otro navegador), el email ya quedó confirmado: se manda a `/login` con el mensaje "Tu correo está confirmado. Inicia sesión."
- **Registro con un email ya existente**: Supabase no devuelve error (evita enumerar cuentas); la app muestra el mismo "Revisa tu correo".
- **`getClaims()` en servidor y proxy**, nunca `getSession()` (AGENTS.md).
- **Server Actions + `useActionState`** para los formularios; errores de Supabase traducidos a español por código (`invalid_credentials`, `email_not_confirmed`, `over_email_send_rate_limit`, `weak_password`, genérico).
- **Route groups**: `app/(app)/` con la navegación inferior y las 4 pestañas; `app/(auth)/` sin navegación para login y registro.
- **Logout** en un encabezado mínimo del Dashboard (no hay pantalla de ajustes todavía).

## Context

- Dependencias nuevas (en el stack aprobado): `@supabase/ssr` y su peer `@supabase/supabase-js`.
- Variables: `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (ya en `.env.example`). No se usa la service role key.
- Configuración en el dashboard de Supabase (la hace el usuario): Authentication → URL Configuration: Site URL y Redirect URLs con `http://localhost:3000/auth/confirm` (y la URL de producción cuando exista).
- El SMTP por defecto de Supabase tiene un límite bajo de correos por hora: suficiente para pocos usuarios.
- `cacheComponents: true`: lo que lee cookies va dentro de `<Suspense>`.
- Patrones base: ejemplo oficial `with-supabase` de Next.js (`lib/supabase/{client,server,proxy}.ts`) y `node_modules/next/dist/docs/app/guides/authentication.md`.
- Copy en español, tuteo, breve. Targets ≥ 48px, mobile-first, tokens de shadcn (modo oscuro).
