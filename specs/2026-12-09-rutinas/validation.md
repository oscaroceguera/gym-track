# Phase 4 — Rutinas: Validation

## Automated

- [x] `formatDays`: `[1, 3, 5]` → "L · X · V"; `[0, 6]` → "S · D" (domingo al final); `[]` → "Sin días fijos"
- [x] `moveItem`: sube, baja, y en los extremos devuelve la lista igual sin mutar la original
- [x] `templateInput`: acepta nombre limpio y ordena días; rechaza nombre de 1 o 61 caracteres, día 7 o -1, días repetidos, lista de ejercicios vacía, más de 30, repetidos o un id que no es UUID
- [x] `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm format:check`, `pnpm dupes` en verde; el build no avisa de rutas bloqueantes

## Manual (dev, 375px, claro y oscuro)

- [x] Sin rutinas, Entrenamientos muestra "Aún no tienes rutinas" y "Nueva rutina"; el enlace a Ejercicios sigue ahí
- [x] Crear "Pierna" (L, J) con 3 ejercicios: aparece en la lista con "L · J" y "3 ejercicios"
- [x] En la hoja, buscar funciona y un ejercicio ya agregado no aparece; elegir uno lo agrega al final y cierra la hoja
- [x] ↑/↓ reordenan; el primero no sube y el último no baja; ✕ quita
- [x] Editar: cambiar nombre, días y orden → al volver a abrir se ve igual que se guardó
- [x] Guardar sin ejercicios o con nombre de 1 carácter muestra el error en español y conserva el borrador
- [x] Eliminar pide confirmación; "Cancelar" no borra; confirmar vuelve a la lista sin la rutina
- [x] Abrir `/entrenamientos/rutinas/<id>` de otro usuario o un id inventado → 404
- [x] Sin sesión, `/entrenamientos/rutinas/nueva` y `/entrenamientos/rutinas/<id>` → `/login`
- [x] Targets ≥ 48px; "Guardar" y "Nueva rutina" al alcance del pulgar; la pestaña Entrenamientos se marca activa en las subrutas

## Tono

- [x] Copy en español, tuteo, frases cortas (lista, editor, hoja, diálogo y errores)

## Definition of done

Todo lo anterior marcado y roadmap Phase 4 marcada.
