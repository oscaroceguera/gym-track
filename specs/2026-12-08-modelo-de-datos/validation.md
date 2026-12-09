# Phase 1 — Modelo de datos: Validation

## Automated

- [x] `pnpm exec prisma validate` sin errores
- [x] `pnpm exec prisma migrate status`: "Database schema is up to date", 2 migraciones (`init`, `enable_rls`)
- [x] Consulta a `pg_tables` (vía `prisma db execute` o el SQL editor): `rowsecurity = true` en las 9 tablas de `public` (más `_prisma_migrations` si aplica)
- [x] `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm format:check`, `pnpm dupes` en verde
- [x] `lib/generated/` no aparece en `git status`

## Manual

- [x] Table Editor de Supabase muestra las 9 tablas con sus columnas y relaciones
- [x] Security Advisor de Supabase sin alertas de "RLS disabled"
- [x] Una consulta con la publishable key por la Data API a cualquier tabla devuelve 0 filas o error (no datos)
- [x] Importar `lib/data/db.ts` desde un Client Component rompe el build (`server-only`) — probar y revertir
- [x] `.env.local` no está en git; `.env.example` lista `DATABASE_URL` y `DIRECT_URL` con su puerto

## Definition of done

Todo lo anterior marcado, README explica el setup de la base, `AGENTS.md` lista los scripts `db:*`, roadmap Phase 1 marcada.
