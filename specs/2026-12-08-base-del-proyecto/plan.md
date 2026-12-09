# Phase 0 — Base del proyecto: Plan

## 1. shadcn/ui

1. `pnpm dlx shadcn@latest init` con base neutral → `components.json`, `lib/utils.ts`, tokens en `app/globals.css`.
2. Cambiar la variante `dark` a `@media (prefers-color-scheme: dark)` y mover los tokens `.dark` a ese media query.
3. Agregar solo los componentes que se usen.

## 2. Layout y navegación

1. `app/layout.tsx`: `lang="es"`, metadata "GymTrack", `viewport.themeColor` claro/oscuro, `<main>` con padding inferior + `<BottomNav />`.
2. `lib/nav.ts`: items de navegación + `isActiveRoute(pathname, href)`.
3. `components/bottom-nav.tsx`: barra fija inferior, ≥48px, `aria-current="page"`, safe-area.
4. Páginas placeholder (`/`, `/entrenamientos`, `/progreso`, `/nutricion`) con un componente compartido.

## 3. Vitest y Zod

1. `pnpm add zod`.
2. `lib/nav.spec.ts` para `isActiveRoute`.

## 4. Env y README

1. `.env.example` con las variables que vienen (sin valores).
2. README en español: requisitos, setup, comandos.

## 5. Cierre

1. Checks: lint, typecheck, test, build, dupes.
2. Marcar Phase 0 en `specs/roadmap.md`.
