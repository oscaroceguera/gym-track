# Phase 8 — Peso corporal y nutrición: Requirements

## Scope

Incluye:

- **Peso corporal en `/progreso`**: formulario (fecha + peso), gráfica de evolución con todo el historial y lista de los últimos registros. Cada registro se puede editar o borrar.
- **Nutrición en `/nutricion`**: resumen de hoy (kcal, proteína y, si existen, carbs y grasas), formulario del día (fecha, calorías, proteína, carbs y grasas opcionales) y lista de los últimos días. Cada registro se puede editar o borrar.
- **Un registro por día**: al guardar en una fecha que ya tiene registro, se reemplaza (upsert por `userId` + `date`). Esto también hace que reenviar el mismo formulario no duplique nada.
- **Editar**: tocar un registro de la lista llena el formulario con su fecha y valores. Al elegir en el formulario una fecha que ya tiene registro, se precargan sus valores.

No incluye: metas de calorías o proteína, porcentajes o barras de progreso, filtro de rango en la gráfica, gráfica de nutrición, base de datos de alimentos, peso o nutrición en el dashboard (Phase 10), offline (Phase 12), unidades distintas de kg o gramos.

### Datos

Sin migración: `WeightLog` y `NutritionLog` (Phase 1) ya tienen `@@unique([userId, date])`.

| Modelo         | Campo      | Regla                                                          |
| -------------- | ---------- | -------------------------------------------------------------- |
| ambos          | `date`     | `"YYYY-MM-DD"` desde el cliente; no futura, máximo 1 año atrás |
| `WeightLog`    | `weightKg` | 20–400 kg, redondeado a 2 decimales                            |
| `NutritionLog` | `calories` | Entero 0–20000, obligatorio                                    |
| `NutritionLog` | `proteinG` | Entero 0–1000, obligatorio                                     |
| `NutritionLog` | `carbsG`   | Entero 0–2000, opcional (vacío → `null`)                       |
| `NutritionLog` | `fatG`     | Entero 0–1000, opcional (vacío → `null`)                       |
| ambos          | `userId`   | Usuario autenticado, nunca del cliente                         |

## Decisions

- **Peso en Progreso, nutrición en Nutrición.** `/progreso` deja de ser "Próximamente". La gráfica de volumen se agregará ahí en la Phase 10. La navegación no cambia.
- **Fechas como día, no como instante.** La columna es `@db.Date`. El cliente envía `"YYYY-MM-DD"` según la zona del navegador (hoy por defecto, con `<input type="date">`). El servidor lo guarda como medianoche UTC de ese día y lo devuelve como `"YYYY-MM-DD"`. Para mostrarlo se formatea en UTC, porque `LocalDate` lo correría un día en zonas negativas. Validación: no más de 1 día después del "hoy" UTC del servidor (margen de zona horaria) y no más de 1 año atrás.
- **Helpers de fecha compartidos.** `toDateInput` sale de `lib/cardio/dates.ts` a `lib/dates.ts`, junto con `dayToDate` y `dateToDay`, y cardio importa desde ahí.
- **Precarga sin pedir datos extra.** La página manda al formulario los registros recientes (últimos 30 días de nutrición y todo el peso, que es poco), y el formulario cliente busca el de la fecha elegida.
- **Resumen de hoy en el cliente.** El servidor no conoce el "hoy" del usuario, así que el resumen se calcula en el cliente con la fecha del navegador. Sin registro: "Aún no registras nada hoy."
- **Gráfica**: Recharts (`LineChart`, en un Client Component), con eje X por fecha y eje Y en kg con dominio ajustado a los datos. Con menos de 2 registros se muestra "Registra tu peso al menos dos días para ver la gráfica." Recharts está en el stack aprobado y se instala en esta fase (`pnpm add recharts`).
- **Borrar** pide confirmación con `ConfirmDialog` y borra por `userId` + `date`.
- **Propiedad**: cada acción llama `requireUser()`. Leer, guardar y borrar filtran por `userId`.

## Context

- Patrones: `lib/data/cardio.ts` (server-only, Decimal → number), `app/(app)/entrenamientos/cardio/actions.ts` (Zod, `fieldErrors`, `refresh()`), `components/cardio-form.tsx`, `components/stepper-input.tsx`, `components/confirm-dialog.tsx`, `lib/cardio/schema.ts` (helper `optional`).
- Cargar los skills `recharts` y `shadcn-ui` antes de hacer la gráfica y la UI. No se agregan componentes shadcn salvo que hagan falta (si hace falta `chart` de shadcn, avisar antes).
- Copy en español, tuteo, breve. Mobile-first a 375px, targets ≥ 48px, "Guardar" al alcance del pulgar, tokens de shadcn (modo oscuro, también en la gráfica).
- Lo que no se pueda probar a mano va a `specs/qa-pendiente.md`.
