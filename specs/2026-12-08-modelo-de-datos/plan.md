# Phase 1 — Modelo de datos: Plan

## 1. Proyecto Supabase (usuario)

1. Crear el rol `prisma` en el SQL editor (SQL del paso 1 de la guía de Prisma de Supabase).
2. Copiar a `.env.local`: `DATABASE_URL` (Transaction pooler, 6543, usuario `prisma.<ref>`) y `DIRECT_URL` (Session pooler, 5432).

## 2. Prisma

1. `pnpm add @prisma/client@7.10.1 @prisma/adapter-pg@7.10.1 server-only` y `pnpm add -D prisma@7.10.1`.
2. `prisma.config.ts`: carga `.env.local` si existe, `schema`, `migrations.path`, `datasource.url = DIRECT_URL`.
3. Scripts en `package.json`: `db:generate`, `db:migrate`, `db:deploy`, `db:studio`, `postinstall`.
4. Ignorar `lib/generated/` en git y ESLint.

## 3. Schema y migraciones

1. `prisma/schema.prisma` con los modelos y enums de `requirements.md`.
2. Migración `init` generada sin conexión con `prisma migrate diff --from-empty --to-schema`.
3. Migración `enable_rls` a mano: `ALTER TABLE … ENABLE ROW LEVEL SECURITY` en cada tabla.
4. Aplicar con `pnpm db:deploy` y comprobar con `prisma migrate status` y `migrate dev` (sin drift).

## 4. Módulo de datos

1. `lib/data/db.ts`: `import "server-only"`, cliente Prisma singleton con `PrismaPg` sobre `DATABASE_URL`.

## 5. Docs

1. `.env.example` y README: pasos del rol `prisma`, qué URL va en cada variable, comandos `db:*`.
2. `AGENTS.md`: listar los scripts de Prisma.

## 6. Cierre

1. Checks: lint, typecheck, test, build, format, dupes.
2. Marcar Phase 1 en `specs/roadmap.md`.
