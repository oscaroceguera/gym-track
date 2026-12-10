# Roadmap — GymTrack

Cada fase es pequeña y entregable por sí sola. `feature-spec` toma la primera fase con todos sus items en `[ ]`.

## Phase 0: Base del proyecto

- [x] Inicializar shadcn/ui con tema y modo oscuro
- [x] Layout mobile-first con navegación inferior (Dashboard, Entrenamientos, Progreso, Nutrición)
- [x] Configurar Vitest y Zod
- [x] `.env.example` y sección de setup en el README

## Phase 1: Modelo de datos

- [x] Conectar Prisma a Supabase Postgres (URL pooled + direct)
- [x] `schema.prisma`: User, Exercise, WorkoutTemplate, WorkoutSession, Set, CardioSession, WeightLog, NutritionLog (con campo de visibilidad para compartir plantillas)
- [x] Primera migración
- [x] Políticas RLS en Supabase
- [x] Módulo de datos server-only

## Phase 2: Autenticación

- [x] Clientes de Supabase (server/browser) con `@supabase/ssr`
- [x] Registro, login y logout con email/password
- [x] Protección de rutas en `proxy.ts`
- [x] Sincronizar el usuario de Supabase Auth con la tabla User

## Phase 3: Ejercicios

- [x] Catálogo base de ejercicios (seed) con grupo muscular
- [x] Crear ejercicios propios
- [x] Buscador/selector de ejercicios

## Phase 4: Rutinas

- [x] Listar rutinas
- [x] Crear y editar rutina (días de la semana + ejercicios ordenados)
- [x] Eliminar rutina

## Phase 5: Entrenamiento de pesas

- [x] Iniciar entreno desde una rutina o desde cero
- [x] Registrar sets (peso, reps, RPE/RIR opcional, notas) prellenados con el set anterior
- [x] Agregar/quitar ejercicios durante el entreno
- [x] Finalizar entreno

## Phase 6: Cardio

- [x] Registrar sesión de cardio (tipo, duración, distancia y calorías opcionales)
- [x] Cardio dentro de un entreno o independiente

## Phase 7: Historial y PRs

- [x] Historial de entrenamientos con detalle
- [x] Detección automática de PRs (con tests)
- [x] Mostrar PRs en el entreno y en el historial

## Phase 8: Peso corporal y nutrición

- [x] Registrar peso (fecha + peso)
- [x] Gráfica de evolución del peso
- [x] Registro diario de calorías y proteína
- [x] Carbohidratos y grasas opcionales
- [x] Resumen del día

## Phase 10: Progreso y Dashboard

- [x] Gráfica de volumen por semana y por músculo (cálculo con tests)
- [x] Dashboard con resumen: último entreno, peso, nutrición del día, PRs recientes

## Phase 11: PWA instalable

- [x] `app/manifest.ts` e íconos
- [x] Service worker con caché del app shell
- [x] Verificar instalación en el celular (criterios en Chrome; celular real en `qa-pendiente.md`)

## Phase 12: Offline

- [x] Cola en IndexedDB para entrenos/sets registrados sin conexión
- [x] Sincronización idempotente al recuperar conexión (ids generados en cliente, con tests)
- [x] Indicador de estado offline/pendiente de sincronizar (prueba manual en `qa-pendiente.md`)

## Phase 13: Exportar datos y compartir rutinas

- [x] Exportar todos los datos del usuario en JSON
- [x] Exportar en CSV
- [x] Hacer pública una rutina / compartir por enlace (prueba manual en `qa-pendiente.md`)
- [x] Copiar una rutina compartida a mi cuenta (prueba manual en `qa-pendiente.md`)
