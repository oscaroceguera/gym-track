# Phase 13 — Exportar datos y compartir rutinas: Plan

## 1. Lógica pura de exportación (con tests)

1. `lib/export/csv.ts`: `toCsv(headers, rows)` — escape RFC 4180, BOM, guardia contra fórmulas; celdas `null`/`undefined` → vacío.
2. `lib/export/rows.ts`: mapear los datos exportados a filas de cada CSV (sets, cardio, peso, nutrición); fechas ISO.
3. `*.spec.ts` para ambos.

## 2. Datos de exportación

1. `lib/data/export.ts` (server-only): `getExportData(userId)` — todas las tablas filtradas por `userId`, en orden cronológico; ejercicios de catálogo referenciados solo por nombre.

## 3. Descargas

1. `app/exportar/[archivo]/route.ts`: `GET` con lista cerrada (`datos.json`, `sets.csv`, `cardio.csv`, `peso.csv`, `nutricion.csv`); `getCurrentUser()` → 401 sin sesión; 404 para otros nombres; `Content-Type`, `Content-Disposition: attachment; filename="gymtrack-…"`, `Cache-Control: no-store`.
2. Verificar que el SW no cachea estas respuestas (solo app shell).

## 4. Página Cuenta

1. `app/(app)/cuenta/page.tsx`: email, sección "Exportar datos" con un enlace-botón por archivo (`<a href download>`), aviso de que se necesita conexión.
2. Enlace "Cuenta" en `components/account-bar.tsx`.

## 5. Compartir rutina

1. `lib/data/templates.ts`: `setTemplateVisibility(userId, id, visibility)`; `getSharedTemplate(userId, id)` (PUBLIC o propia, con ejercicios en orden y autor-propio/catálogo); `getTemplate` devuelve también `visibility`.
2. `rutinas/actions.ts`: `shareTemplateAction` / `unshareTemplateAction` (Zod uuid + `requireUser`).
3. `components/share-template.tsx` (cliente): botón Compartir / Dejar de compartir, enlace visible y "Copiar enlace" (Web Share → clipboard, aviso "Enlace copiado").
4. Montarlo en `rutinas/[id]/page.tsx`.

## 6. Ver y copiar rutina compartida

1. `lib/data/templates.ts`: `copySharedTemplate(userId, id)` en transacción (reusar catálogo por id; ejercicios del autor por nombre o crearlos; copia `PRIVATE`); null si no es pública.
2. `copySharedTemplateAction` → redirect a `/entrenamientos/rutinas/<copia>`.
3. `app/(app)/entrenamientos/rutinas/compartida/[id]/page.tsx`: solo lectura + "Copiar a mi cuenta" (oculto si es propia, con enlace a editar); no pública → "Esta rutina no existe o ya no está compartida."

## 7. Cierre

1. `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm format:check`, `pnpm dupes`.
2. QA manual (ver `validation.md`); tick en `roadmap.md`.
