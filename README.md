# GymTrack

PWA mobile-first para registrar entrenamientos de pesas y cardio, peso corporal y nutrición básica. Cada usuario tiene su cuenta y solo ve sus datos.

Stack: Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4 + shadcn/ui · Supabase (Postgres + Auth) · Prisma · Zod · Vitest.

## Requisitos

- Node.js según [`.nvmrc`](.nvmrc) (`nvm use`)
- [pnpm](https://pnpm.io) (no usar npm ni yarn)

## Setup

```bash
nvm use
pnpm install
cp .env.example .env.local   # rellena los valores (ver comentarios en el archivo)
pnpm db:deploy               # aplica las migraciones a tu base
pnpm dev                     # http://localhost:3000
```

### Base de datos (Supabase)

1. Crea un proyecto en [supabase.com](https://supabase.com).
2. En el SQL editor crea el rol `prisma` con el SQL del paso 1 de la [guía de Prisma de Supabase](https://supabase.com/docs/guides/database/prisma) (usa una contraseña fuerte).
3. En **Connect**, copia las URLs del pooler a `.env.local` cambiando el usuario por `prisma.<project-ref>`: Transaction pooler (6543) en `DATABASE_URL` y Session pooler (5432) en `DIRECT_URL`.

Si Prisma falla con `P1000` (autenticación), revisa que el usuario de **ambas** URLs sea `prisma.<project-ref>`: el mensaje de error muestra el usuario sin el sufijo `.<project-ref>`.

### Autenticación (Supabase Auth)

1. En **Connect → API keys**, copia la Project URL y la publishable key (`sb_publishable_...`) a `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
2. En **Authentication → URL Configuration**: Site URL `http://localhost:3000` (en producción, la URL de Vercel) y en Redirect URLs agrega `http://localhost:3000/auth/confirm` (y la de producción).
3. Deja activo **Confirm email** en la configuración del proveedor Email (sección Authentication). El correo por defecto ya funciona; no hace falta editar la plantilla.

El SMTP por defecto de Supabase envía pocos correos por hora: si el registro falla por límite, espera o configura un SMTP propio.

RLS está activo sin políticas en todas las tablas: la Data API de Supabase no expone datos. La app accede solo con Prisma y filtra cada consulta por el usuario.

`pnpm install` también configura los git hooks (`.githooks/`): los commits siguen [Conventional Commits](https://www.conventionalcommits.org).

## Comandos

| Comando            | Qué hace                                 |
| ------------------ | ---------------------------------------- |
| `pnpm dev`         | Servidor de desarrollo                   |
| `pnpm build`       | Build de producción                      |
| `pnpm lint`        | ESLint                                   |
| `pnpm typecheck`   | Tipos de rutas + `tsc --noEmit`          |
| `pnpm test`        | Tests unitarios con Vitest (`*.spec.ts`) |
| `pnpm format`      | Formatea con Prettier                    |
| `pnpm dupes`       | Detecta código duplicado (jscpd)         |
| `pnpm db:migrate`  | Crea y aplica una migración (desarrollo) |
| `pnpm db:deploy`   | Aplica migraciones pendientes            |
| `pnpm db:generate` | Regenera el cliente de Prisma            |
| `pnpm db:studio`   | Abre Prisma Studio                       |

## Documentación

- [`specs/`](specs/): misión, stack, roadmap y el spec de cada fase.
- [`AGENTS.md`](AGENTS.md): reglas de arquitectura y convenciones.
- [`CHANGELOG.md`](CHANGELOG.md): cambios por fase y correcciones.
