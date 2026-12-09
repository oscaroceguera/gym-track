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
pnpm dev                     # http://localhost:3000
```

`pnpm install` también configura los git hooks (`.githooks/`): los commits siguen [Conventional Commits](https://www.conventionalcommits.org).

## Comandos

| Comando          | Qué hace                                 |
| ---------------- | ---------------------------------------- |
| `pnpm dev`       | Servidor de desarrollo                   |
| `pnpm build`     | Build de producción                      |
| `pnpm lint`      | ESLint                                   |
| `pnpm typecheck` | Tipos de rutas + `tsc --noEmit`          |
| `pnpm test`      | Tests unitarios con Vitest (`*.spec.ts`) |
| `pnpm format`    | Formatea con Prettier                    |
| `pnpm dupes`     | Detecta código duplicado (jscpd)         |

## Documentación

- [`specs/`](specs/): misión, stack, roadmap y el spec de cada fase.
- [`AGENTS.md`](AGENTS.md): reglas de arquitectura y convenciones.
