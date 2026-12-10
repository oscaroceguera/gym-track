# Phase 13 — Exportar datos y compartir rutinas: Validation

## Automated

- [x] `lib/export/csv.spec.ts`: BOM y encabezados; comas, comillas y saltos de línea escapados; `null` → vacío; celdas que empiezan con `= + - @` prefijadas con `'`; números negativos no se rompen en columnas numéricas (solo texto lleva guardia)
- [x] `lib/export/rows.spec.ts`: filas de sets (fecha, ejercicio, nº de set, opcionales vacíos), cardio, peso y nutrición con fechas ISO
- [x] `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm format:check` y `pnpm dupes` en verde

## Manual (`pnpm build && pnpm start`, Chrome a 375px, con sesión)

No probado con sesión (navegador de Playwright ocupado): todo va a `specs/qa-pendiente.md`. Ya probado: sin sesión, `/cuenta` y `/exportar/datos.json` → `/login`.

- [ ] Dashboard → "Cuenta" → `/cuenta`; cada botón descarga su archivo con el nombre correcto
- [ ] JSON contiene ejercicios propios, rutinas, entrenos con sets, cardio, peso y nutrición, y nada de otro usuario
- [ ] CSV abre bien en una hoja de cálculo (acentos, notas con comas/saltos de línea en una sola celda)
- [ ] Sin sesión: `/exportar/datos.json` no descarga datos (proxy → `/login`; el handler responde 401 si se llega sin sesión); `/exportar/otro.csv` → 404
- [ ] Rutina → "Compartir" → enlace visible y "Copiar enlace" funciona; editar la rutina la mantiene compartida
- [ ] Con otra cuenta: abrir el enlace muestra la rutina; "Copiar a mi cuenta" crea una copia privada con los mismos días y ejercicios en orden; ejercicios propios del autor aparecen como propios en mi cuenta (sin duplicar si ya tenía uno con ese nombre)
- [ ] "Dejar de compartir" → el enlace muestra "ya no está compartida" y copiar falla con mensaje
- [ ] Mi propia rutina compartida: la página no ofrece copiar, sí editar
- [ ] Claro y oscuro legibles; targets ≥ 44px; sin errores en consola ni en el log del servidor

## Tono

- [x] Copy en español, tuteo, frases cortas

## Definition of done

Todo lo anterior marcado (o anotado en `specs/qa-pendiente.md`) y la Phase 13 marcada en el roadmap.
