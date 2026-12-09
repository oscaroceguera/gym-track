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

- [ ] Clientes de Supabase (server/browser) con `@supabase/ssr`
- [ ] Registro, login y logout con email/password
- [ ] Protección de rutas en `proxy.ts`
- [ ] Sincronizar el usuario de Supabase Auth con la tabla User

## Phase 3: Ejercicios

- [ ] Catálogo base de ejercicios (seed) con grupo muscular
- [ ] Crear ejercicios propios
- [ ] Buscador/selector de ejercicios

## Phase 4: Rutinas

- [ ] Listar rutinas
- [ ] Crear y editar rutina (días de la semana + ejercicios ordenados)
- [ ] Eliminar rutina

## Phase 5: Entrenamiento de pesas

- [ ] Iniciar entreno desde una rutina o desde cero
- [ ] Registrar sets (peso, reps, RPE/RIR opcional, notas) prellenados con el set anterior
- [ ] Agregar/quitar ejercicios durante el entreno
- [ ] Finalizar entreno

## Phase 6: Cardio

- [ ] Registrar sesión de cardio (tipo, duración, distancia y calorías opcionales)
- [ ] Cardio dentro de un entreno o independiente

## Phase 7: Historial y PRs

- [ ] Historial de entrenamientos con detalle
- [ ] Detección automática de PRs (con tests)
- [ ] Mostrar PRs en el entreno y en el historial

## Phase 8: Peso corporal

- [ ] Registrar peso (fecha + peso)
- [ ] Gráfica de evolución del peso

## Phase 9: Nutrición

- [ ] Registro diario de calorías y proteína
- [ ] Carbohidratos y grasas opcionales
- [ ] Resumen del día

## Phase 10: Progreso y Dashboard

- [ ] Gráfica de volumen por semana y por músculo (cálculo con tests)
- [ ] Dashboard con resumen: último entreno, peso, nutrición del día, PRs recientes

## Phase 11: PWA instalable

- [ ] `app/manifest.ts` e íconos
- [ ] Service worker con caché del app shell
- [ ] Verificar instalación en el celular

## Phase 12: Offline

- [ ] Cola en IndexedDB para entrenos/sets registrados sin conexión
- [ ] Sincronización idempotente al recuperar conexión (ids generados en cliente, con tests)
- [ ] Indicador de estado offline/pendiente de sincronizar

## Phase 13: Exportar datos

- [ ] Exportar todos los datos del usuario en JSON
- [ ] Exportar en CSV

## Phase 14: Compartir rutinas (opcional)

- [ ] Hacer pública una rutina / compartir por enlace
- [ ] Copiar una rutina compartida a mi cuenta
