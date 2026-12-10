# Phase 10 — Progreso y Dashboard: Requirements

## Scope

Incluye:

- **Volumen semanal en `/progreso`**: gráfica de barras con una barra por semana (últimas 12, la semana empieza en lunes). Volumen = Σ peso × reps de los sets de entrenos **finalizados**. Chips para filtrar por grupo muscular ("Todos" por defecto; solo aparecen los grupos con volumen en el periodo).
- **Dashboard en `/`** (reemplaza "Próximamente"):
  - **Último entreno**: nombre de la rutina (o "Entreno libre"), fecha, ejercicios y sets. Enlaza a `/entrenamientos/historial/[id]`.
  - **Peso**: último registro (kg y fecha). Enlaza a `/progreso`.
  - **Nutrición de hoy**: kcal y proteína de hoy (según el navegador). Enlaza a `/nutricion`.
  - **PRs recientes**: los últimos 5 (ejercicio, peso × reps, tipo de PR, fecha). Cada uno enlaza a su entreno.
  - Cada tarjeta sin datos muestra un mensaje corto y una acción (p. ej. "Empezar entreno", "Registrar peso").

No incluye: rango de semanas configurable, volumen de cardio, gráficas en el dashboard, metas, comparativas entre semanas, PWA/offline (Phases 11–12).

### Datos

Sin migración. Se lee de `Set` (+ `WorkoutSession.startedAt/endedAt`, `Exercise.muscleGroup`), `WeightLog`, `NutritionLog`.

| Dato                | Regla                                                                                   |
| ------------------- | --------------------------------------------------------------------------------------- |
| Volumen de un set   | `weightKg × reps` (kg)                                                                  |
| Semana              | Lunes (zona del navegador) en `"YYYY-MM-DD"`                                            |
| Sesiones contadas   | Solo con `endedAt`; fecha = `startedAt`                                                 |
| PR reciente         | Sets que `getPRs` marca como PR, ordenados por fecha del entreno (más reciente primero) |
| Todas las consultas | Filtran por el `userId` autenticado                                                     |

## Decisions

- **Barras por semana + filtro por músculo** (no barras apiladas): se leen bien a 375px.
- **Agrupar por semana en el cliente.** El servidor no conoce la zona del usuario. El servidor manda filas por sesión × grupo muscular (`startedAt`, `muscleGroup`, `volumeKg`) de las últimas 13 semanas (una de margen); una función pura y probada (`weeklyVolume`) las agrupa por semana local, rellena las semanas vacías con 0 y filtra por músculo.
- **PRs** reutilizan `getPRs` (Phase 7): no se guarda nada nuevo.
- **"Hoy" de nutrición en el cliente** con `useToday`, como en `/nutricion`.
- **Tarjetas enlazadas** al detalle correspondiente; estados vacíos con CTA.
- `ComingSoon` se borra: el dashboard era su único uso.

## Context

- Patrones: `components/weight-chart.tsx` (Recharts con tokens del tema), `lib/data/history.ts` (resumen de sesión), `lib/data/prs.ts`, `components/daily-log.tsx` (`useToday`), `components/local-date.tsx`, `components/pr-badge.tsx`, `lib/dates.ts`.
- Cargar el skill `recharts` antes de la gráfica.
- Copy en español, tuteo, breve. Mobile-first a 375px, targets ≥ 44px, tokens de shadcn (modo oscuro).
- Lo que no se pueda probar a mano va a `specs/qa-pendiente.md`.
