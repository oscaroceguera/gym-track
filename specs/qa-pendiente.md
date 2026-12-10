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
