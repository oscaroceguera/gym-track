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
