# Tech Stack — GymTrack

## Lenguajes y frameworks

- TypeScript (strict)
- Next.js 16 (App Router) + React 19 — consultar `node_modules/next/dist/docs/` antes de escribir código de Next.
- Node según `.nvmrc`; gestor de paquetes **pnpm**.

## Librerías y herramientas

| Área          | Elección                                                           |
| ------------- | ------------------------------------------------------------------ |
| Base de datos | Supabase Postgres                                                  |
| Auth          | Supabase Auth (email/password) vía `@supabase/ssr`                 |
| ORM           | Prisma                                                             |
| Validación    | Zod (inputs de Server Actions / route handlers)                    |
| UI            | Tailwind CSS v4 + shadcn/ui                                        |
| Gráficas      | Recharts                                                           |
| PWA           | `app/manifest.ts` + service worker; IndexedDB para la cola offline |
| Tests         | Vitest (lógica: PRs, volumen, sync offline)                        |
| Deploy        | Vercel                                                             |

## Convenciones y restricciones

- No se agregan dependencias fuera de esta lista sin aprobación.
- Server Components por defecto; `"use client"` solo cuando haga falta interactividad.
- Mutaciones vía Server Actions validadas con Zod.
- Cada consulta Prisma filtra por el `userId` autenticado; nunca se acepta `userId` del cliente. RLS de Supabase como defensa adicional.
- Prisma solo en un módulo de datos server-only.
- Protección de rutas en `proxy.ts` + re-chequeo del usuario en cada página/acción protegida.
- Secretos (`DATABASE_URL`, service role key) solo en servidor; `.env.example` siempre actualizado.
- Mobile-first, targets táctiles ≥ 44px, modo oscuro, copy de UI en español.
- Antes de cerrar una fase: `pnpm lint`, `pnpm build` y tests de Vitest en verde.
