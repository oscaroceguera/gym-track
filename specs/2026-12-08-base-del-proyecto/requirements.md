# Phase 0 — Base del proyecto: Requirements

## Scope

Incluye:

- shadcn/ui inicializado con el tema neutral por defecto y modo oscuro.
- Layout mobile-first con navegación inferior de 4 pestañas.
- Zod instalado; Vitest (ya configurado) con un primer test real.
- `.env.example` y README en español con sección de setup.

No incluye: Prisma, Supabase, auth, contenido real de las pestañas, PWA/manifest, toggle de tema.

| Pestaña        | Ruta              | Ícono (lucide) | Contenido en esta fase         |
| -------------- | ----------------- | -------------- | ------------------------------ |
| Dashboard      | `/`               | `House`        | Título + estado "Próximamente" |
| Entrenamientos | `/entrenamientos` | `Dumbbell`     | Título + estado "Próximamente" |
| Progreso       | `/progreso`       | `ChartLine`    | Título + estado "Próximamente" |
| Nutrición      | `/nutricion`      | `Apple`        | Título + estado "Próximamente" |

## Decisions

- **Placeholders**: las 4 rutas existen ya para que la navegación sea real; el contenido llega en fases posteriores.
- **Modo oscuro solo por sistema** (`prefers-color-scheme`), sin `next-themes` ni toggle: cero dependencias extra y cumple "dark mode everywhere".
- **Tema neutral por defecto de shadcn**, íconos `lucide-react` (dependencia propia de shadcn).
- **Zod** se instala pero no se escribe ningún schema hasta que haya un input real (Phase 1/2).
- Pestaña activa: `/` coincide solo exacto; las demás por prefijo de segmento (`/progreso` y `/progreso/x`, no `/progresoX`). Lógica pura en `lib/nav.ts`, probada con Vitest.

## Context

- Copy de UI en español, breve y directa.
- Targets táctiles ≥ 48px, navegación al alcance del pulgar (abajo), respeta `safe-area-inset-bottom`.
- Solo tokens del tema shadcn (sin colores fijos).
- Server Components por defecto; solo la barra de navegación es `"use client"` (necesita `usePathname`).
- `next.config.ts` tiene `cacheComponents: true`.
