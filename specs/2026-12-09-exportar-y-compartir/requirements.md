# Phase 13 — Exportar datos y compartir rutinas: Requirements

## Scope

Incluye:

- **Página `/cuenta`** (dentro de `(app)`, con `<Protected>`), enlazada desde `AccountBar` en el Dashboard. Agrupa la exportación de datos.
- **Exportar JSON**: un archivo `gymtrack-datos.json` con todos los datos del usuario.
- **Exportar CSV**: un archivo por tipo, cada uno con su botón de descarga (sin ZIP, sin dependencias nuevas).
- **Compartir rutina por enlace**: en la página de editar rutina, un botón "Compartir" la pasa a `PUBLIC` y muestra el enlace con "Copiar enlace" (Web Share si existe, si no `navigator.clipboard`); "Dejar de compartir" la regresa a `PRIVATE` y el enlace deja de funcionar.
- **Ver rutina compartida**: página de solo lectura (nombre, días, ejercicios en orden) para cualquier usuario **con sesión**, solo si la rutina es `PUBLIC` (o es del propio usuario).
- **Copiar a mi cuenta**: botón en esa página que crea una copia privada de la rutina en la cuenta del usuario y lo lleva a editarla.

No incluye: importar datos (JSON → cuenta), enlaces visibles sin sesión, listado/directorio de rutinas públicas, sincronizar copias con el original, compartir otra cosa que rutinas, exportar desde modo offline.

### Archivos de exportación

| Archivo                  | Contenido                                                                                                                                                        |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `gymtrack-datos.json`    | `{ version: 1, exportedAt, user: { email }, exercises (propios), templates (+ ejercicios en orden), sessions (+ ejercicios y sets), cardio, weight, nutrition }` |
| `gymtrack-sets.csv`      | fecha del entreno, ejercicio, grupo muscular, nº de set, peso (kg), reps, RPE, RIR, notas                                                                        |
| `gymtrack-cardio.csv`    | fecha, tipo, duración (min), distancia (km), calorías                                                                                                            |
| `gymtrack-peso.csv`      | fecha, peso (kg)                                                                                                                                                 |
| `gymtrack-nutricion.csv` | fecha, calorías, proteína (g), carbohidratos (g), grasas (g)                                                                                                     |

Los nombres exactos de columnas siguen el esquema Prisma; los CSV usan encabezados en español, fechas ISO (`YYYY-MM-DD` o ISO completo para timestamps) y vacío para opcionales.

## Decisions

- **Descarga por route handler** (`GET`), no Server Action: el navegador necesita una respuesta con `Content-Disposition: attachment`. Una ruta dinámica (p. ej. `app/exportar/[archivo]/route.ts`) con lista cerrada de archivos; cualquier otro nombre → 404. El handler re-chequea al usuario (sin sesión → 401) además de `proxy.ts`; `Cache-Control: no-store`.
- **Un CSV por tipo** en vez de ZIP: sin dependencias, cada CSV se abre directo en una hoja de cálculo. El JSON es el respaldo completo.
- **CSV seguro**: separador coma, UTF-8 con BOM (Excel muestra bien acentos), RFC 4180 (comillas dobles si hay coma/comilla/salto de línea) y prefijo `'` en celdas que empiezan con `= + - @` (evita inyección de fórmulas en notas o nombres).
- **Ownership**: el export lee solo filas con el `userId` autenticado (más los ejercicios de catálogo que referencian, solo por nombre). Nunca se acepta `userId` del cliente.
- **El enlace usa el id de la rutina** (`/entrenamientos/rutinas/compartida/[id]`): uuid difícil de adivinar; dejar de compartir lo revoca. Ver/copiar exige sesión (grupo pequeño de amigos), así que `proxy.ts` no cambia.
- **Copiar rutina** en una transacción: lee la rutina con `visibility = PUBLIC` (o propia); ejercicios del catálogo se reusan por id; ejercicios propios del autor se reusan si ya tengo uno con el mismo nombre (`@@unique([userId, name])`), si no se crean en mi cuenta con su grupo muscular. La copia es `PRIVATE`, con el mismo nombre y días. Si la rutina ya no es pública → "Esta rutina ya no está compartida."
- **Sin componente Switch**: compartir/dejar de compartir es un botón (shadcn `Button`); no hace falta agregar componentes.
- `saveTemplate` no toca `visibility`: editar una rutina compartida la mantiene compartida.
- RLS no cambia: Prisma conecta con rol privilegiado; la regla de visibilidad vive en el módulo de datos.

## Context

- Base existente: `lib/data/templates.ts` (`getTemplate`, `saveTemplate`), `app/(app)/entrenamientos/rutinas/actions.ts` (patrón de acciones con Zod + `requireUser`), `components/template-editor.tsx`, `components/account-bar.tsx`, `lib/data/guards.ts` (`isUniqueViolation`), enum `Visibility` ya en el esquema.
- Route handlers: `node_modules/next/dist/docs/app/api-reference/file-conventions/route.md`. Auth en el handler con `getCurrentUser()` (no redirigir en una descarga: responder 401).
- Copy en español, tuteo, breve. Mobile-first a 375px, targets ≥ 44px, tokens de shadcn (modo oscuro).
