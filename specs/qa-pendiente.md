# QA pendiente — al terminar las fases del MVP

Pruebas manuales que se dejaron para el final. Al cerrar cada fase, agrega aquí lo que no se pudo probar (con la fase y el punto de su `validation.md`); al probarlo, márcalo y actualiza ese `validation.md`.

## Phase 5 — Entrenamiento de pesas

- [ ] Editar la rutina a mitad del entreno no cambia los ejercicios del entreno (se copian a `SessionExercise` al empezar)
- [ ] Abrir `/entrenamientos/sesiones/<id>` de **otro usuario** → 404 (necesita una segunda cuenta)
- [ ] Sin sesión, `/entrenamientos/sesiones/<id>` → `/login` (navegador sin sesión)

Ya probado: id inventado → 404; sesión finalizada → `/entrenamientos`.

## Phase 6 — Cardio

- [ ] Descartar un entreno con cardio borra también ese cardio (lo garantiza el FK `ON DELETE CASCADE`, pero no se revisó en la base)
- [ ] Abrir `/entrenamientos/cardio/<id>` de **otro usuario** → 404 (necesita una segunda cuenta)
- [ ] Sin sesión, `/entrenamientos/cardio/nuevo` → `/login` (navegador sin sesión)

## Phase 7 — Historial y PRs

- [ ] Abrir `/entrenamientos/historial/<id>` de **otro usuario** → 404 (necesita una segunda cuenta)
- [ ] Sin sesión, `/entrenamientos/historial` → `/login` (navegador sin sesión)
- [ ] Paginación con más de 20 elementos reales (se probó con tamaño de página 2)
- [ ] Al agregar un ejercicio, un tap mientras la hoja todavía se está abriendo agregó un ejercicio distinto (visto con Playwright); revisar en el celular

## Phase 8 — Peso corporal y nutrición

- [ ] Los registros de peso y nutrición de **otro usuario** no aparecen en `/progreso` ni en `/nutricion` (necesita una segunda cuenta; todas las consultas filtran por `userId`)
- [ ] El selector de fecha nativo en el celular respeta el máximo (hoy) y la fecha no se corre un día

Ya probado: sin sesión, `/progreso` → `/login`.

## Phase 10 — Progreso y Dashboard

- [ ] "PRs recientes" con PRs reales: muestra los últimos 5 con su tipo y enlaza al entreno (la cuenta de prueba no tenía PRs)
- [ ] Un entreno activo (sin finalizar) no cuenta en el volumen semanal (lo filtra `endedAt not null`, no se probó a mano)
- [ ] Cuenta sin datos: cada tarjeta del dashboard muestra su mensaje vacío y su acción (solo se vio la de PRs)
- [ ] Un entreno del domingo en la noche cae en la semana correcta en el celular (zona del navegador)

Ya probado: dashboard y `/progreso` a 375px en claro y oscuro, filtro por músculo, enlaces de las tarjetas, sin errores en consola ni en el log de dev.

## Phase 11 — PWA instalable

- [ ] Celular real (Android e iOS): instalar desde el menú del navegador ("Instalar app" / "Agregar a inicio"), ícono correcto y abre en modo standalone en `/` (necesita el deploy en HTTPS)
- [ ] Con el SW activo (`pnpm build && pnpm start`): iniciar sesión, cerrar sesión y registrar un set siguen funcionando (el SW no toca POST ni respuestas RSC, pero no se probó con sesión)

Ya probado (Chromium headless, `pnpm start`): manifest e íconos sin sesión (200), SW activo y controlando, Cache Storage solo con `/offline` + íconos + `/_next/static`, página "Sin conexión" offline con estilos en claro y oscuro, "Reintentar" recupera la página, cambiar `CACHE_VERSION` borra el caché viejo, `Page.getInstallabilityErrors` vacío, y en `pnpm dev` no se registra SW.

## Phase 12 — Offline

Todo el recorrido manual de `specs/2026-12-09-offline/validation.md` (con `pnpm build && pnpm start`, sesión iniciada y DevTools › Network › Offline):

- [ ] Sin red: registrar 3 sets, editar uno y borrar otro → marcados como pendientes, prefill del último set, banner "Sin conexión" con el contador
- [ ] Al volver la red se sincronizan solos, en orden y sin duplicados (historial / BD); el contador llega a 0
- [ ] Sin red + recargar → `/offline`; con red, abrir cualquier página → la cola se vacía
- [ ] Dos pestañas o sincronizar dos veces → sin duplicados
- [ ] Finalizar sin red → "Conéctate para finalizar."; con sets pendientes → "Hay sets sin sincronizar…"; con red → finaliza
- [ ] Con red, guardar un set se ve igual que antes (sin parpadeo del banner)
- [ ] Banner y marca de pendiente en claro y oscuro a 375px; sin errores en consola ni en el log del servidor
- [ ] Celular real: modo avión a mitad del entreno, registrar sets, volver la señal

## Phase 13 — Exportar datos y compartir rutinas

El navegador de Playwright con sesión estaba ocupado por otra sesión. Todo el recorrido manual de `specs/2026-12-09-exportar-y-compartir/validation.md` (con `pnpm build && pnpm start`, sesión iniciada, 375px):

- [ ] Dashboard → tocar el email → `/cuenta`; cada botón descarga su archivo con el nombre `gymtrack-…`
- [ ] El JSON trae ejercicios propios, rutinas, entrenos con sets, cardio, peso y nutrición, y nada de otro usuario
- [ ] Los CSV abren bien en una hoja de cálculo (acentos; notas con comas o saltos de línea en una sola celda)
- [ ] `/exportar/otro.csv` con sesión → 404
- [ ] Rutina → "Compartir" → enlace visible y "Copiar enlace" (hoja de compartir en el celular, portapapeles en escritorio); guardar la rutina la mantiene compartida
- [ ] Con otra cuenta: abrir el enlace → "Copiar a mi cuenta" crea una copia privada con mismos días y ejercicios en orden; los ejercicios propios del autor quedan como propios, sin duplicar si ya existía uno con ese nombre
- [ ] "Dejar de compartir" → el enlace dice "ya no está compartida" y copiar desde una pestaña abierta muestra el error
- [ ] Mi propia rutina compartida: la página ofrece "Editar", no copiar
- [ ] Abrir un enlace de rutina compartida sin sesión → login → al entrar se abre la rutina (no el Dashboard)
- [ ] Claro y oscuro legibles, targets ≥ 44px, sin errores en consola ni en el log del servidor

Ya probado: sin sesión, `/cuenta` y `/exportar/datos.json` → `/login` (307).
